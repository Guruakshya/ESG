import { useState } from "react";
import { useNavigate } from "react-router";
import AppLayout from "../../components/AppLayout";
import { Search, ChevronRight } from "lucide-react";

const faqArticles = [
  { id: "1", title: "How do I create a new workspace?", category: "Getting Started" },
  { id: "2", title: "What ESG standards are supported?", category: "Standards" },
  { id: "3", title: "How does the AI analysis work?", category: "Analysis" },
  { id: "4", title: "Can I export reports?", category: "Reports" },
  { id: "5", title: "How do I invite team members?", category: "Team Management" },
  { id: "6", title: "What file formats are supported?", category: "Documents" },
];

export default function FAQSearch() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredArticles = faqArticles.filter(article =>
    article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    article.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="p-6 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Help Center</h1>

        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search for help..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h2 className="font-semibold text-gray-900">Frequently Asked Questions</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {filteredArticles.map((article) => (
              <button
                key={article.id}
                onClick={() => navigate(`/faq/${article.id}`)}
                className="w-full p-4 hover:bg-gray-50 transition-colors text-left flex items-center justify-between group"
              >
                <div>
                  <p className="font-medium text-gray-900 group-hover:text-blue-600">{article.title}</p>
                  <p className="text-sm text-gray-500 mt-1">{article.category}</p>
                </div>
                <ChevronRight size={20} className="text-gray-400 group-hover:text-blue-600" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
