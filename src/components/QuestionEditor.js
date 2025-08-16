// client/src/components/QuestionEditor.js - Complete Version
import React from 'react';
import { Upload, X, Plus, Trash2, GripVertical } from 'lucide-react';

const QuestionEditor = ({ question, index, onUpdate, onDelete, onImageUpload }) => {

  const renderCategorizeEditor = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Categories</label>
        {question.categories.map((category, idx) => (
          <div key={idx} className="flex gap-2 mb-2">
            <input
              type="text"
              value={category}
              onChange={(e) => {
                const newCategories = [...question.categories];
                newCategories[idx] = e.target.value;
                onUpdate({ categories: newCategories });
              }}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
              placeholder={`Category ${idx + 1}`}
            />
            <button
              onClick={() => {
                const newCategories = question.categories.filter((_, i) => i !== idx);
                onUpdate({ categories: newCategories });
              }}
              className="px-2 py-2 text-red-600 hover:bg-red-50 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
        <button
          onClick={() => onUpdate({ categories: [...question.categories, `Category ${question.categories.length + 1}`] })}
          className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200"
        >
          <Plus className="w-3 h-3 inline mr-1" />
          Add Category
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Items to Categorize</label>
        {question.items.map((item, idx) => (
          <div key={idx} className="flex gap-2 mb-2">
            <input
              type="text"
              value={item}
              onChange={(e) => {
                const newItems = [...question.items];
                newItems[idx] = e.target.value;
                onUpdate({ items: newItems });
              }}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
              placeholder={`Item ${idx + 1}`}
            />
            <button
              onClick={() => {
                const newItems = question.items.filter((_, i) => i !== idx);
                onUpdate({ items: newItems });
              }}
              className="px-2 py-2 text-red-600 hover:bg-red-50 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
        <button
          onClick={() => onUpdate({ items: [...question.items, `Item ${question.items.length + 1}`] })}
          className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200"
        >
          <Plus className="w-3 h-3 inline mr-1" />
          Add Item
        </button>
      </div>
    </div>
  );

  const renderClozeEditor = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">
          Passage (Use [blank] to create fill-in-the-blank spaces)
        </label>
        <textarea
          value={question.passage}
          onChange={(e) => {
            const passage = e.target.value;
            const blanks = (passage.match(/\[([^\]]+)\]/g) || []).map(match => 
              match.slice(1, -1)
            );
            onUpdate({ passage, blanks });
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          rows={6}
          placeholder="Enter your passage with [blank] spaces..."
        />
      </div>
      
      {question.blanks && question.blanks.length > 0 && (
        <div>
          <label className="block text-sm font-medium mb-2">
            Detected Blanks ({question.blanks.length})
          </label>
          <div className="flex flex-wrap gap-2">
            {question.blanks.map((blank, idx) => (
              <span key={idx} className="px-2 py-1 bg-orange-100 text-orange-800 rounded-lg text-sm">
                {blank}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderComprehensionEditor = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Reading Passage</label>
        <textarea
          value={question.passage}
          onChange={(e) => onUpdate({ passage: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          rows={6}
          placeholder="Enter the reading passage..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Sub-questions</label>
        {question.subQuestions.map((subQ, idx) => (
          <div key={subQ.id} className="border border-gray-200 rounded-lg p-4 mb-3">
            <div className="flex justify-between items-start mb-3">
              <h4 className="font-medium">Question {idx + 1}</h4>
              <button
                onClick={() => {
                  const newSubQuestions = question.subQuestions.filter(q => q.id !== subQ.id);
                  onUpdate({ subQuestions: newSubQuestions });
                }}
                className="text-red-600 hover:bg-red-50 p-1 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              value={subQ.question}
              onChange={(e) => {
                const newSubQuestions = question.subQuestions.map(q =>
                  q.id === subQ.id ? { ...q, question: e.target.value } : q
                );
                onUpdate({ subQuestions: newSubQuestions });
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3"
              placeholder="Enter question..."
            />

            <select
              value={subQ.type}
              onChange={(e) => {
                const newSubQuestions = question.subQuestions.map(q =>
                  q.id === subQ.id ? { 
                    ...q, 
                    type: e.target.value,
                    options: e.target.value === 'multiple-choice' ? ['Option A', 'Option B'] : undefined
                  } : q
                );
                onUpdate({ subQuestions: newSubQuestions });
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg mb-3"
            >
              <option value="multiple-choice">Multiple Choice</option>
              <option value="short-answer">Short Answer</option>
              <option value="true-false">True/False</option>
            </select>

            {subQ.type === 'multiple-choice' && (
              <div>
                <label className="block text-sm font-medium mb-2">Options</label>
                {subQ.options.map((option, optIdx) => (
                  <div key={optIdx} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => {
                        const newOptions = [...subQ.options];
                        newOptions[optIdx] = e.target.value;
                        const newSubQuestions = question.subQuestions.map(q =>
                          q.id === subQ.id ? { ...q, options: newOptions } : q
                        );
                        onUpdate({ subQuestions: newSubQuestions });
                      }}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                      placeholder={`Option ${optIdx + 1}`}
                    />
                    <button
                      onClick={() => {
                        const newOptions = subQ.options.filter((_, i) => i !== optIdx);
                        const newSubQuestions = question.subQuestions.map(q =>
                          q.id === subQ.id ? { ...q, options: newOptions } : q
                        );
                        onUpdate({ subQuestions: newSubQuestions });
                      }}
                      className="px-2 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => {
                    const newOptions = [...subQ.options, `Option ${subQ.options.length + 1}`];
                    const newSubQuestions = question.subQuestions.map(q =>
                      q.id === subQ.id ? { ...q, options: newOptions } : q
                    );
                    onUpdate({ subQuestions: newSubQuestions });
                  }}
                  className="px-3 py-1 text-sm bg-teal-100 text-teal-700 rounded-lg hover:bg-teal-200"
                >
                  <Plus className="w-3 h-3 inline mr-1" />
                  Add Option
                </button>
              </div>
            )}
          </div>
        ))}

        <button
          onClick={() => {
            const newSubQuestion = {
              id: Date.now(),
              question: '',
              type: 'multiple-choice',
              options: ['Option A', 'Option B']
            };
            onUpdate({ subQuestions: [...question.subQuestions, newSubQuestion] });
          }}
          className="px-3 py-2 bg-teal-100 text-teal-700 rounded-lg hover:bg-teal-200"
        >
          <Plus className="w-4 h-4 inline mr-1" />
          Add Sub-question
        </button>
      </div>
    </div>
  );

  const getQuestionTypeColor = (type) => {
    switch (type) {
      case 'categorize': return 'border-purple-500';
      case 'cloze': return 'border-orange-500';
      case 'comprehension': return 'border-teal-500';
      default: return 'border-gray-300';
    }
  };

  const getQuestionTypeBadge = (type) => {
    const colors = {
      categorize: 'bg-purple-100 text-purple-800',
      cloze: 'bg-orange-100 text-orange-800',
      comprehension: 'bg-teal-100 text-teal-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className={`bg-white rounded-lg border-2 p-6 ${getQuestionTypeColor(question.type)}`}>
      <div className="flex items-start gap-4 mb-4">
        <GripVertical className="w-5 h-5 text-gray-400 mt-1 cursor-move" />
        
        <div className="flex-1">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <span className="text-lg font-semibold text-gray-700">#{index + 1}</span>
              <span className={`px-2 py-1 rounded-lg text-sm font-medium ${getQuestionTypeBadge(question.type)}`}>
                {question.type.charAt(0).toUpperCase() + question.type.slice(1)}
              </span>
            </div>
            <button
              onClick={onDelete}
              className="text-red-600 hover:bg-red-50 p-2 rounded-lg"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <input
                type="text"
                value={question.question}
                onChange={(e) => onUpdate({ question: e.target.value })}
                placeholder="Enter your question..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-lg font-medium"
              />
            </div>

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={question.required}
                  onChange={(e) => onUpdate({ required: e.target.checked })}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-sm font-medium">Required</span>
              </label>

              <div className="flex-1">
                {question.image ? (
                  <div className="relative inline-block">
                    <img src={question.image} alt="Question" className="h-32 w-auto rounded-lg" />
                    <button
                      onClick={() => onUpdate({ image: '' })}
                      className="absolute -top-2 -right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                    <Upload className="w-4 h-4" />
                    <span className="text-sm">Add Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => e.target.files[0] && onImageUpload(e.target.files[0])}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            {question.type === 'categorize' && renderCategorizeEditor()}
            {question.type === 'cloze' && renderClozeEditor()}
            {question.type === 'comprehension' && renderComprehensionEditor()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionEditor;