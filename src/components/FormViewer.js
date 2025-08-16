import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Check, AlertCircle, ArrowRight } from 'lucide-react';
import { api } from '../config/api';

const FormViewer = () => {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [responses, setResponses] = useState({});
  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [draggedItem, setDraggedItem] = useState(null);

  useEffect(() => {
    const loadForm = async (formId) => {
      try {
        const response = await api.getForm(formId);
        if (response.ok) {
          const formData = await response.json();
          setForm(formData);
          initializeResponses(formData.questions);
        }
      } catch (error) {
        console.error('Error loading form:', error);
      }
    };

    if (id) {
      loadForm(id);
    }
  }, [id]);

  const initializeResponses = (questions) => {
    const initialResponses = {};
    questions.forEach(question => {
      switch (question.type) {
        case 'categorize':
          initialResponses[question.id] = {};
          break;
        case 'cloze':
          initialResponses[question.id] = {};
          break;
        case 'comprehension':
          initialResponses[question.id] = {};
          question.subQuestions.forEach(subQ => {
            initialResponses[question.id][subQ.id] = subQ.type === 'multiple-choice' ? '' : '';
          });
          break;
        default:
          initialResponses[question.id] = '';
      }
    });
    setResponses(initialResponses);
  };

  const validateResponses = () => {
    const newErrors = {};
    let isValid = true;

    form.questions.forEach(question => {
      if (question.required) {
        const response = responses[question.id];
        // eslint-disable-next-line 
        switch (question.type) {
          case 'categorize':
            const categorizedItems = Object.keys(response).length;
            if (categorizedItems === 0) {
              newErrors[question.id] = 'Please categorize at least one item';
              isValid = false;
            }
            break;
          case 'cloze':
            const filledBlanks = Object.keys(response).length;
            if (filledBlanks === 0) {
              newErrors[question.id] = 'Please fill in at least one blank';
              isValid = false;
            }
            break;
          case 'comprehension':
            const answeredSubQuestions = Object.keys(response).filter(subId => response[subId]).length;
            if (answeredSubQuestions === 0) {
              newErrors[question.id] = 'Please answer at least one sub-question';
              isValid = false;
            }
            break;
        }
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateResponses()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.submitResponse({
        formId: id,
        responses: responses,
        submittedAt: new Date().toISOString()
      });

      if (response.ok) {
        setIsSubmitted(true);
      } else {
        alert('Error submitting form');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('Error submitting form');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ... (rest of the component methods remain the same - renderCategorizeQuestion, renderClozeQuestion, renderComprehensionQuestion)
  
  const renderCategorizeQuestion = (question) => {
    const handleDragStart = (e, item) => {
      setDraggedItem(item);
      e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = (e, category) => {
      e.preventDefault();
      if (draggedItem) {
        setResponses(prev => ({
          ...prev,
          [question.id]: {
            ...prev[question.id],
            [draggedItem]: category
          }
        }));
        setDraggedItem(null);
      }
    };

    const removeFromCategory = (item) => {
      setResponses(prev => {
        const newResponses = { ...prev[question.id] };
        delete newResponses[item];
        return {
          ...prev,
          [question.id]: newResponses
        };
      });
    };

    const getCategorizedItems = (category) => {
      return Object.entries(responses[question.id] || {})
        .filter(([item, cat]) => cat === category)
        .map(([item]) => item);
    };

    const getUnCategorizedItems = () => {
      const categorized = Object.keys(responses[question.id] || {});
      return question.items.filter(item => !categorized.includes(item));
    };

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {question.categories.map((category, idx) => (
            <div
              key={idx}
              className="border-2 border-dashed border-gray-300 rounded-lg p-4 min-h-32"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, category)}
            >
              <h4 className="font-semibold mb-3 text-center bg-gray-100 py-2 rounded">{category}</h4>
              <div className="space-y-2">
                {getCategorizedItems(category).map((item, itemIdx) => (
                  <div
                    key={itemIdx}
                    className="bg-blue-100 text-blue-800 px-3 py-2 rounded-lg flex justify-between items-center"
                  >
                    <span>{item}</span>
                    <button
                      onClick={() => removeFromCategory(item)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div>
          <h4 className="font-semibold mb-3">Items to Categorize:</h4>
          <div className="flex flex-wrap gap-3">
            {getUnCategorizedItems().map((item, idx) => (
              <div
                key={idx}
                draggable
                onDragStart={(e) => handleDragStart(e, item)}
                className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg cursor-move border-2 border-transparent hover:border-gray-300 transition-colors"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderClozeQuestion = (question) => {
    const renderPassageWithBlanks = () => {
      const parts = question.passage.split(/\[([^\]]+)\]/);
      let blankIndex = 0;

      return parts.map((part, idx) => {
        if (idx % 2 === 1) {
          const currentBlankIndex = blankIndex++;
          return (
            <input
              key={idx}
              type="text"
              value={responses[question.id][currentBlankIndex] || ''}
              onChange={(e) => {
                setResponses(prev => ({
                  ...prev,
                  [question.id]: {
                    ...prev[question.id],
                    [currentBlankIndex]: e.target.value
                  }
                }));
              }}
              className="inline-block mx-1 px-2 py-1 border-b-2 border-blue-500 bg-transparent text-blue-700 font-medium min-w-20 text-center"
              placeholder="____"
            />
          );
        }
        return <span key={idx}>{part}</span>;
      });
    };

    return (
      <div className="bg-gray-50 p-6 rounded-lg">
        <div className="text-lg leading-relaxed">
          {renderPassageWithBlanks()}
        </div>
      </div>
    );
  };

  const renderComprehensionQuestion = (question) => {
    return (
      <div className="space-y-6">
        <div className="bg-gray-50 p-6 rounded-lg">
          <h4 className="font-semibold mb-3">Reading Passage:</h4>
          <div className="text-gray-700 leading-relaxed whitespace-pre-line">
            {question.passage}
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-semibold">Answer the following questions:</h4>
          {question.subQuestions.map((subQ, idx) => (
            <div key={subQ.id} className="border border-gray-200 rounded-lg p-4">
              <h5 className="font-medium mb-3">{idx + 1}. {subQ.question}</h5>
              
              {subQ.type === 'multiple-choice' && (
                <div className="space-y-2">
                  {subQ.options.map((option, optIdx) => (
                    <label key={optIdx} className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded">
                      <input
                        type="radio"
                        name={`${question.id}_${subQ.id}`}
                        value={option}
                        checked={responses[question.id][subQ.id] === option}
                        onChange={(e) => {
                          setResponses(prev => ({
                            ...prev,
                            [question.id]: {
                              ...prev[question.id],
                              [subQ.id]: e.target.value
                            }
                          }));
                        }}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              )}

              {subQ.type === 'short-answer' && (
                <textarea
                  value={responses[question.id][subQ.id] || ''}
                  onChange={(e) => {
                    setResponses(prev => ({
                      ...prev,
                      [question.id]: {
                        ...prev[question.id],
                        [subQ.id]: e.target.value
                      }
                    }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  rows={3}
                  placeholder="Enter your answer..."
                />
              )}

              {subQ.type === 'true-false' && (
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name={`${question.id}_${subQ.id}`}
                      value="true"
                      checked={responses[question.id][subQ.id] === 'true'}
                      onChange={(e) => {
                        setResponses(prev => ({
                          ...prev,
                          [question.id]: {
                            ...prev[question.id],
                            [subQ.id]: e.target.value
                          }
                        }));
                      }}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span>True</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name={`${question.id}_${subQ.id}`}
                      value="false"
                      checked={responses[question.id][subQ.id] === 'false'}
                      onChange={(e) => {
                        setResponses(prev => ({
                          ...prev,
                          [question.id]: {
                            ...prev[question.id],
                            [subQ.id]: e.target.value
                          }
                        }));
                      }}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span>False</span>
                  </label>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (!form) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading form...</p>
        </div>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full mx-4 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h2>
          <p className="text-gray-600 mb-6">Your response has been successfully submitted.</p>
          <button
            onClick={() => window.location.href = '/'}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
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

            <form onSubmit={handleSubmit} className="space-y-8">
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

                    {errors[question.id] && (
                      <div className="flex items-center gap-2 text-red-600 text-sm mb-4">
                        <AlertCircle className="w-4 h-4" />
                        {errors[question.id]}
                      </div>
                    )}

                    <div className="ml-12">
                      {question.type === 'categorize' && renderCategorizeQuestion(question)}
                      {question.type === 'cloze' && renderClozeQuestion(question)}
                      {question.type === 'comprehension' && renderComprehensionQuestion(question)}
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex justify-end pt-6">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-lg font-medium"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit Form
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormViewer;