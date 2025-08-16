import React from 'react';

const FormPreview = ({ form }) => {
  const renderCategorizePreview = (question) => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {question.categories.map((category, idx) => (
          <div key={idx} className="border-2 border-dashed border-gray-300 rounded-lg p-4 min-h-24">
            <h4 className="font-semibold text-center bg-gray-100 py-2 rounded">{category}</h4>
          </div>
        ))}
      </div>
      <div>
        <h4 className="font-semibold mb-2">Items to Categorize:</h4>
        <div className="flex flex-wrap gap-2">
          {question.items.map((item, idx) => (
            <span key={idx} className="bg-gray-100 px-3 py-1 rounded-lg text-sm">
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );

  const renderClozePreview = (question) => {
    const renderPassageWithBlanks = () => {
      const parts = question.passage.split(/\[([^\]]+)\]/);
      return parts.map((part, idx) => {
        if (idx % 2 === 1) {
          return (
            <span key={idx} className="inline-block mx-1 px-2 py-1 border-b-2 border-blue-500 bg-blue-50 text-blue-700 font-medium min-w-16 text-center">
              ____
            </span>
          );
        }
        return <span key={idx}>{part}</span>;
      });
    };

    return (
      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="text-base leading-relaxed">
          {renderPassageWithBlanks()}
        </div>
      </div>
    );
  };

  const renderComprehensionPreview = (question) => (
    <div className="space-y-4">
      <div className="bg-gray-50 p-4 rounded-lg">
        <h4 className="font-semibold mb-2">Reading Passage:</h4>
        <div className="text-gray-700 leading-relaxed whitespace-pre-line">
          {question.passage}
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="font-semibold">Questions:</h4>
        {question.subQuestions.map((subQ, idx) => (
          <div key={subQ.id} className="border border-gray-200 rounded-lg p-3">
            <h5 className="font-medium mb-2">{idx + 1}. {subQ.question}</h5>
            
            {subQ.type === 'multiple-choice' && (
              <div className="space-y-1">
                {subQ.options.map((option, optIdx) => (
                  <div key={optIdx} className="flex items-center gap-2">
                    <div className="w-4 h-4 border border-gray-300 rounded-full"></div>
                    <span className="text-sm">{option}</span>
                  </div>
                ))}
              </div>
            )}

            {subQ.type === 'short-answer' && (
              <div className="border border-gray-300 rounded p-2 bg-gray-50 text-gray-500 text-sm">
                [Short answer field]
              </div>
            )}

            {subQ.type === 'true-false' && (
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border border-gray-300 rounded-full"></div>
                  <span className="text-sm">True</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border border-gray-300 rounded-full"></div>
                  <span className="text-sm">False</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-sm">
        {form.headerImage && (
          <div className="w-full h-64 rounded-t-lg overflow-hidden">
            <img 
              src={form.headerImage} 
              alt="Form Header" 
              className="w-full h-full object-cover"
            />
          </div>
        )}
        
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{form.title}</h1>
            {form.description && (
              <p className="text-gray-600 text-lg leading-relaxed">{form.description}</p>
            )}
          </div>

          <div className="space-y-8">
            {form.questions.map((question, index) => (
              <div key={question.id} className="border-b border-gray-200 pb-8 last:border-b-0">
                <div className="mb-6">
                  <div className="flex items-start gap-3 mb-4">
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                      {index + 1}
                    </span>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        {question.question}
                        {question.required && <span className="text-red-500 ml-1">*</span>}
                      </h3>
                      {question.image && (
                        <img 
                          src={question.image} 
                          alt="Question" 
                          className="mt-3 rounded-lg max-w-md w-full h-auto"
                        />
                      )}
                    </div>
                  </div>

                  <div className="ml-12">
                    {question.type === 'categorize' && renderCategorizePreview(question)}
                    {question.type === 'cloze' && renderClozePreview(question)}
                    {question.type === 'comprehension' && renderComprehensionPreview(question)}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-6">
            <div className="px-8 py-3 bg-gray-100 text-gray-600 rounded-lg text-lg font-medium">
              Submit Form (Preview Mode)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormPreview;