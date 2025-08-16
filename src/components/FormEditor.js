// client/src/components/FormEditor.js - Updated with API config
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Save, Eye, Upload, X } from 'lucide-react';
import QuestionEditor from './QuestionEditor';
import FormPreview from './FormPreview';
import { api } from '../config/api';

const FormEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: 'Untitled Form',
    description: '',
    headerImage: '',
    questions: []
  });
  const [isPreview, setIsPreview] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id && id !== 'new') {
      loadForm(id);
    }
  }, [id]);

  const loadForm = async (formId) => {
    try {
      const response = await api.getForm(formId);
      if (response.ok) {
        const formData = await response.json();
        setForm(formData);
      }
    } catch (error) {
      console.error('Error loading form:', error);
    }
  };

  const saveForm = async () => {
    setLoading(true);
    try {
      let response;
      if (id && id !== 'new') {
        response = await api.updateForm(id, form);
      } else {
        response = await api.createForm(form);
      }

      if (response.ok) {
        const savedForm = await response.json();
        if (!id || id === 'new') {
          navigate(`/editor/${savedForm._id}`);
        }
        alert('Form saved successfully!');
      }
    } catch (error) {
      console.error('Error saving form:', error);
      alert('Error saving form');
    } finally {
      setLoading(false);
    }
  };

  const addQuestion = (type) => {
    const newQuestion = {
      id: Date.now().toString(),
      type,
      question: '',
      image: '',
      required: false,
      ...getDefaultQuestionData(type)
    };
    setForm(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion]
    }));
  };

  const getDefaultQuestionData = (type) => {
    switch (type) {
      case 'categorize':
        return {
          categories: ['Category 1', 'Category 2'],
          items: ['Item 1', 'Item 2']
        };
      case 'cloze':
        return {
          passage: 'This is a sample passage with [blank] spaces to fill.',
          blanks: ['blank']
        };
      case 'comprehension':
        return {
          passage: 'Read the following passage and answer the questions.',
          subQuestions: [
            { id: 1, question: 'Question 1?', type: 'multiple-choice', options: ['Option A', 'Option B'] }
          ]
        };
      default:
        return {};
    }
  };

  const updateQuestion = (questionId, updates) => {
    setForm(prev => ({
      ...prev,
      questions: prev.questions.map(q => 
        q.id === questionId ? { ...q, ...updates } : q
      )
    }));
  };

  const deleteQuestion = (questionId) => {
    setForm(prev => ({
      ...prev,
      questions: prev.questions.filter(q => q.id !== questionId)
    }));
  };

  const handleImageUpload = async (file, target, questionId = null) => {
    try {
      const response = await api.uploadImage(file);
      
      if (response.ok) {
        const { url } = await response.json();
        
        // Construct full image URL
        const fullImageUrl = url.startsWith('http') ? url : `http://localhost:5001${url}`;
        
        if (target === 'header') {
          setForm(prev => ({ ...prev, headerImage: fullImageUrl }));
        } else if (target === 'question' && questionId) {
          updateQuestion(questionId, { image: fullImageUrl });
        }
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Error uploading image. Please try again.');
    }
  };

  if (isPreview) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">Form Preview</h1>
            <button
              onClick={() => setIsPreview(false)}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Back to Editor
            </button>
          </div>
        </div>
        <FormPreview form={form} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold text-gray-900">Form Builder</h1>
            <div className="flex gap-2">
              <button
                onClick={() => setIsPreview(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                Preview
              </button>
              <button
                onClick={saveForm}
                disabled={loading}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {loading ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Form Title"
                className="w-full text-3xl font-bold border-none outline-none bg-transparent"
              />
              <textarea
                value={form.description}
                onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Form Description"
                className="w-full mt-2 text-gray-600 border-none outline-none bg-transparent resize-none"
                rows={2}
              />
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              {form.headerImage ? (
                <div className="relative">
                  <img src={form.headerImage} alt="Header" className="w-full h-48 object-cover rounded-lg" />
                  <button
                    onClick={() => setForm(prev => ({ ...prev, headerImage: '' }))}
                    className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="cursor-pointer flex flex-col items-center gap-2">
                  <Upload className="w-8 h-8 text-gray-400" />
                  <span className="text-gray-600">Upload Header Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => e.target.files[0] && handleImageUpload(e.target.files[0], 'header')}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {form.questions.map((question, index) => (
          <QuestionEditor
            key={question.id}
            question={question}
            index={index}
            onUpdate={(updates) => updateQuestion(question.id, updates)}
            onDelete={() => deleteQuestion(question.id)}
            onImageUpload={(file) => handleImageUpload(file, 'question', question.id)}
          />
        ))}

        <div className="bg-white rounded-lg border p-6">
          <h3 className="text-lg font-semibold mb-4">Add Question</h3>
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={() => addQuestion('categorize')}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Categorize
            </button>
            <button
              onClick={() => addQuestion('cloze')}
              className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Cloze
            </button>
            <button
              onClick={() => addQuestion('comprehension')}
              className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Comprehension
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormEditor;