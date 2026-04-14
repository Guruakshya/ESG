import AppLayout from "../../components/AppLayout";
import { subscriptionPlans } from "../../data/mockData";
import { Check } from "lucide-react";

export default function Subscription() {
  const currentPlan = subscriptionPlans[1]; // Professional

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Subscription & Billing</h1>

        {/* Current Plan */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Current Plan</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold text-blue-600">{currentPlan.name}</p>
              <p className="text-gray-600 mt-1">
                {currentPlan.price}/{currentPlan.period}
              </p>
            </div>
            <button className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50">
              Manage Billing
            </button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-sm text-gray-600">Workspaces</p>
              <p className="text-lg font-semibold text-gray-900">{currentPlan.workspaces}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-sm text-gray-600">Users</p>
              <p className="text-lg font-semibold text-gray-900">{currentPlan.users}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-sm text-gray-600">AI Credits</p>
              <p className="text-lg font-semibold text-gray-900">{currentPlan.credits}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-sm text-gray-600">Storage</p>
              <p className="text-lg font-semibold text-gray-900">{currentPlan.storage}</p>
            </div>
          </div>
        </div>

        {/* Available Plans */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Available Plans</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {subscriptionPlans.map((plan) => (
              <div
                key={plan.name}
                className={`bg-white rounded-lg border-2 p-6 ${
                  plan.name === currentPlan.name
                    ? "border-blue-500"
                    : plan.popular
                    ? "border-purple-500"
                    : "border-gray-200"
                }`}
              >
                {plan.popular && (
                  <span className="inline-block px-3 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-full mb-4">
                    Popular
                  </span>
                )}
                <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                <div className="mt-4 mb-6">
                  <span className="text-3xl font-bold text-gray-900">{plan.price}</span>
                  <span className="text-gray-600">/{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-start gap-2 text-sm">
                    <Check size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                    <span>{plan.workspaces} workspaces</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                    <span>{plan.users} users</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                    <span>{plan.credits}/month</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                    <span>{plan.storage} storage</span>
                  </li>
                </ul>
                <button
                  className={`w-full py-2 rounded-md transition-colors ${
                    plan.name === currentPlan.name
                      ? "bg-gray-100 text-gray-600 cursor-default"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                  disabled={plan.name === currentPlan.name}
                >
                  {plan.name === currentPlan.name ? "Current Plan" : "Upgrade"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
