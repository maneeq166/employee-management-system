import React from 'react';
import Icon from '../components/Icon.jsx';
import Card from '../components/Card.jsx';

const TemplatesPage = () => (
  <div className="flex items-center justify-center h-[60vh]">
    <Card className="text-center max-w-lg">
      <div className="h-14 w-14 rounded-lg bg-gray-50 flex items-center justify-center mx-auto">
        <Icon name="doc" className="h-6 w-6 text-gray-800" />
      </div>
      <h3 className="text-xl font-semibold mt-6 text-gray-900">Coming Soon</h3>
      <p className="text-sm text-gray-600 mt-3">
        Templates for onboarding, performance reviews, and policy documents will be available here shortly.
      </p>
    </Card>
  </div>
);

export default TemplatesPage;
