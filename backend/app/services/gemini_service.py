import asyncio
import json
import logging
from uuid import UUID
import typing_extensions as typing

import google.generativeai as genai

from sqlalchemy import delete, func, select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.models.workspace import Workspace, WorkspaceStatus
from app.models.document import Document
from app.models.flag import Flag, FlagSeverity, FlagStatus
from app.models.remediation import Remediation, RemediationStatus

logger = logging.getLogger(__name__)
settings = get_settings()


def _derive_compliance_score_from_flags(flags: list[Flag]) -> float:
    """Match Frontend_code/src/lib/complianceScore.ts deriveComplianceScoreFromFlags."""
    if not flags:
        return 100.0
    counts = {"critical": 0, "high": 0, "medium": 0, "low": 0}
    for f in flags:
        v = (
            f.severity.value
            if isinstance(f.severity, FlagSeverity)
            else str(f.severity).lower().split(".")[-1]
        )
        if v in counts:
            counts[v] += 1
    c, h, m, lo = counts["critical"], counts["high"], counts["medium"], counts["low"]
    penalty = c * 8 + h * 5 + m * 3 + lo * 1.5
    return float(max(0, min(100, round(100 - min(55, penalty)))))

if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)

# Model for workspace analysis and remediation (Google AI SDK model id).
GEMINI_MODEL = "gemini-3.1-pro-preview"


class FlagSchema(typing.TypedDict):
    title: str
    description: str
    location: str
    page_number: int
    confidence: float
    severity: str  # "critical", "high", "medium", "low"
    standard_code: str


class RemediationSchema(typing.TypedDict):
    original_text: str
    suggested_text: str


async def analyze_workspace_pdfs(workspace_id: UUID, db: AsyncSession):
    """
    Background task to analyze all PDFs in a workspace against selected standards.
    Uses the configured Gemini model (see GEMINI_MODEL) with the File API or text.
    """
    if not settings.GEMINI_API_KEY:
        logger.error("GEMINI_API_KEY is not set. Cannot perform analysis.")
        return

    # Fetch workspace with related data
    query = (
        select(Workspace)
        .options(
            selectinload(Workspace.documents),
            selectinload(Workspace.selected_standards)
        )
        .where(Workspace.id == workspace_id)
    )
    result = await db.execute(query)
    workspace = result.scalar_one_or_none()

    if not workspace:
        logger.error(f"Workspace {workspace_id} not found.")
        return

    try:
        await db.execute(delete(Flag).where(Flag.workspace_id == workspace_id))
        workspace.flags_count = 0
        workspace.remediations_count = 0
        db.add(workspace)
        await db.flush()

        # Step 1: Upload Documents to Gemini
        gemini_files = []
        for doc in workspace.documents:
            # Assuming doc.storage_path is relative to `backend/uploads/{workspace_id}/` or similar
            # In local mode from `pdf_upload.py`, it's stored at `uploads/{workspace_id}/{unique_name}`
            # We usually use Path to resolve it. We need an absolute path to upload to Gemini.
            import os
            from pathlib import Path
            base_dir = Path(__file__).resolve().parent.parent.parent
            file_path = base_dir / doc.storage_path
            
            if file_path.exists():
                logger.info(f"Uploading file {file_path} to Gemini...")
                # Synchronous call wrapped in run_in_executor
                uploaded_file = await asyncio.to_thread(
                    genai.upload_file, 
                    path=str(file_path),
                    display_name=doc.name
                )
                gemini_files.append((doc, uploaded_file))

        # Check if files are uploaded
        if not gemini_files:
            logger.error("No valid documents found to analyze (missing files on disk or no PDFs).")
            workspace.stage = 3
            workspace.status = WorkspaceStatus.ACTIVE
            workspace.compliance_score = 100.0
            await db.commit()
            return

        # Prepare standards context
        standards_context = "Selected Standards for evaluation:\n"
        for standard in workspace.selected_standards:
            standards_context += f"- {standard.standard_code}: {standard.standard_name} ({standard.category})\n"

        logger.info(f"Using standards context: {standards_context}")

        def _join_list(items: list[str] | None) -> str:
            if not items:
                return "Not specified"
            return ", ".join(items)

        reporting_entity_context = f"""Reporting entity context:
- Company name: {workspace.company}
- Country: {workspace.country}
- Reporting year: {workspace.year}
- Sector(s): {_join_list(workspace.sectors)}
- Industries: {_join_list(workspace.industries)}
"""

        national_standard_line = (
            f"National ESG / sustainability reporting requirements applicable in {workspace.country} "
            "(use the named national framework in the reference list below when present)."
        )
        for std in workspace.selected_standards:
            if std.standard_code.startswith("national-"):
                national_standard_line = (
                    f"National ESG standard for {workspace.country}: {std.standard_name} "
                    f"(code {std.standard_code})"
                )
                break

        mandatory_standards_checklist = f"""Mandatory baseline — assess the document against ALL of the following:

1. CSRD (Corporate Sustainability Reporting Directive)
2. ESRS 1 (General requirements)
3. ESRS 2 (General disclosures)
4. EU Taxonomy (EU Taxonomy Regulation and related alignment / KPI disclosures)
5. {national_standard_line}

Also evaluate topic-specific ESRS modules and any other standards in the full reference list below. For each finding, set "standard_code" to the most specific applicable code from that list (e.g. csrd, esrs-1, esrs-2, eu-taxonomy, national-*, E1, S1, …).
"""

        model = genai.GenerativeModel(GEMINI_MODEL)

        for doc, gemini_file in gemini_files:
            # Step 2: Analyze Document for Flags
            analysis_prompt = f"""
You are an expert ESG (Environmental, Social, and Governance) auditor.

{reporting_entity_context}
{mandatory_standards_checklist}
Full reference — selected standards and labels (use these codes in your output where applicable):
{standards_context}

Use the reporting entity context when interpreting materiality and applicability of disclosures.
Identify any missing information, inadequate disclosures, or non-compliant sections against the mandatory baseline and the full reference list.
For each issue, extract the exact location, page number, and assign a severity (critical, high, medium, low).
Provide your response strictly adhering to the schema.
"""

            logger.info(f"Prompting Gemini for Analysis on {doc.name}")
            response = await asyncio.to_thread(
                model.generate_content,
                [gemini_file, analysis_prompt],
                generation_config=genai.GenerationConfig(
                    response_mime_type="application/json",
                    response_schema=list[FlagSchema],
                    temperature=0.2,
                )
            )

            try:
                flags_data = json.loads(response.text)
            except Exception as e:
                logger.error(f"Failed to parse Gemini response for flags: {e}")
                flags_data = []

            # Step 3: Insert Flags into Database
            new_flags = []
            for item in flags_data:
                severity_val = getattr(FlagSeverity, str(item.get("severity", "medium")).upper(), FlagSeverity.MEDIUM)
                flag = Flag(
                    workspace_id=workspace_id,
                    document_id=doc.id,
                    standard_code=item.get("standard_code", "UNKNOWN"),
                    severity=severity_val,
                    title=item.get("title", "Missing Information"),
                    description=item.get("description", ""),
                    location=item.get("location", ""),
                    page_number=item.get("page_number"),
                    confidence=item.get("confidence", 0.9),
                    status=FlagStatus.PENDING
                )
                db.add(flag)
                new_flags.append(flag)

            await db.flush()  # To get flag IDs

            # Step 4: Generate Remediations for each Flag
            for flag in new_flags:
                remediation_prompt = f"""
You are an expert ESG (Environmental, Social, and Governance) consultant.
A compliance issue was found in the document "{doc.name}".

{reporting_entity_context}
Issue Title: {flag.title}
Description: {flag.description}
Location context: {flag.location} (Page {flag.page_number})
Violated Standard: {flag.standard_code}

Based on the document context, the reporting entity above, and the issue, provide the original text segment (if applicable, else indicate "N/A") and a detailed suggested text or paragraph that the company should include to fully remediate this issue and comply with the standard.
"""
                logger.info(f"Prompting Gemini for Remediation on Flag {flag.id}")
                rem_response = await asyncio.to_thread(
                    model.generate_content,
                    [gemini_file, remediation_prompt],
                    generation_config=genai.GenerationConfig(
                        response_mime_type="application/json",
                        response_schema=RemediationSchema,
                        temperature=0.3,
                    )
                )

                try:
                    rem_data = json.loads(rem_response.text)
                    remediation = Remediation(
                        flag_id=flag.id,
                        original_text=rem_data.get("original_text", "N/A"),
                        suggested_text=rem_data.get("suggested_text", "To remediate this issue, please add the required disclosures."),
                        status=RemediationStatus.PENDING
                    )
                    db.add(remediation)
                except Exception as e:
                    logger.error(f"Failed to parse Remediation response: {e}")

        # Update Workspace counters and stage
        await db.flush()
        
        flag_count_res = await db.execute(
            select(func.count(Flag.id)).where(Flag.workspace_id == workspace_id)
        )
        workspace.flags_count = int(flag_count_res.scalar() or 0)

        rem_count_res = await db.execute(
            select(func.count(Remediation.id))
            .select_from(Remediation)
            .join(Flag, Remediation.flag_id == Flag.id)
            .where(Flag.workspace_id == workspace_id)
        )
        workspace.remediations_count = int(rem_count_res.scalar() or 0)

        score_flags_res = await db.execute(
            select(Flag).where(Flag.workspace_id == workspace_id)
        )
        workspace.compliance_score = _derive_compliance_score_from_flags(
            list(score_flags_res.scalars().all())
        )

        # Stay on stage 3 until the user opens remediation (frontend advances to 4).
        workspace.stage = 3
        workspace.status = WorkspaceStatus.ACTIVE
        await db.commit()
        logger.info(f"Workspace {workspace_id} analysis completed successfully.")

    except Exception as e:
        logger.exception(f"Error during workspace analysis: {e}")
        await db.rollback()


async def analyze_single_pdf(file_path: str):
    """
    Test function that analyzes a single PDF directly without database dependencies.
    Returns the parsed flags from Gemini.
    """
    if not settings.GEMINI_API_KEY:
        raise ValueError("GEMINI_API_KEY is not set.")

    logger.info(f"Uploading test file {file_path} to Gemini...")
    uploaded_file = await asyncio.to_thread(
        genai.upload_file, 
        path=file_path,
        display_name="Test Document"
    )

    model = genai.GenerativeModel(GEMINI_MODEL)

    standards_context = "Selected Standards for evaluation:\n- ESRS: European Sustainability Reporting Standards\n"
    
    analysis_prompt = f"""
You are an expert ESG (Environmental, Social, and Governance) auditor.
Review the attached PDF document for compliance with the following standards:
{standards_context}

Identify any missing information, inadequate disclosures, or non-compliant sections regarding these standards.
For each issue, extract the exact location, page number, and assign a severity (critical, high, medium, low).
Provide your response strictly adhering to the schema.
"""

    logger.info("Prompting Gemini for Test Analysis...")
    response = await asyncio.to_thread(
        model.generate_content,
        [uploaded_file, analysis_prompt],
        generation_config=genai.GenerationConfig(
            response_mime_type="application/json",
            response_schema=list[FlagSchema],
            temperature=0.2,
        )
    )

    try:
        flags_data = json.loads(response.text)
        return {"status": "success", "flags": flags_data}
    except Exception as e:
        logger.error(f"Failed to parse Gemini response for test flags: {e}")
        return {"status": "error", "message": "Failed to parse JSON response"}
