import React, { useState } from 'react';
import { Plus, Trash2, Copy, Loader2, Settings2 } from 'lucide-react';
import { generateText, MODELS } from '../services/geminiService';

interface TextRequest {
  id: string;
  disease: string;
  count: number;
}

interface GeneratedResult {
  id: string;
  disease: string;
  texts: string[];
}

export default function TextTab() {
  const [requests, setRequests] = useState<TextRequest[]>([
    { id: crypto.randomUUID(), disease: '', count: 1 },
  ]);
  const [results, setResults] = useState<GeneratedResult[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedModel, setSelectedModel] = useState(MODELS[0].id);

  const addRequest = () => {
    setRequests([...requests, { id: crypto.randomUUID(), disease: '', count: 1 }]);
  };

  const removeRequest = (id: string) => {
    if (requests.length > 1) {
      setRequests(requests.filter((r) => r.id !== id));
    }
  };

  const updateRequest = (id: string, field: keyof TextRequest, value: string | number) => {
    setRequests(
      requests.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    const newResults: GeneratedResult[] = [];

    try {
      for (const req of requests) {
        if (!req.disease.trim()) continue;
        
        const generatedTexts: string[] = [];
        // Generate multiple texts sequentially or in parallel depending on rate limits
        // For simplicity and to avoid hitting rate limits too hard, we do it sequentially here
        for (let i = 0; i < req.count; i++) {
          const text = await generateText(req.disease, selectedModel);
          generatedTexts.push(text);
        }
        
        if (generatedTexts.length > 0) {
          newResults.push({
            id: crypto.randomUUID(),
            disease: req.disease,
            texts: generatedTexts,
          });
        }
      }
      setResults(newResults);
    } catch (error) {
      console.error('Error generating texts:', error);
      alert('Произошла ошибка при генерации текста. Пожалуйста, попробуйте еще раз.');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const updateResultText = (resultId: string, textIndex: number, newText: string) => {
    setResults(results.map(res => {
      if (res.id === resultId) {
        const newTexts = [...res.texts];
        newTexts[textIndex] = newText;
        return { ...res, texts: newTexts };
      }
      return res;
    }));
  };

  return (
    <div className="space-y-8">
      <div className="bg-zen-paper p-8 rounded-md shadow-sm border border-zen-border space-y-6">
        <h2 className="text-2xl font-serif font-bold text-zen-ink mb-6 text-center">Настройки генерации</h2>
        <div className="w-16 h-0.5 bg-zen-red mx-auto mb-8"></div>
        
        {requests.map((req, index) => (
          <div key={req.id} className="flex items-center gap-4">
            <div className="flex-1">
              <label className="block text-sm font-serif italic text-zen-muted mb-2">
                Заболевание
              </label>
              <input
                type="text"
                value={req.disease}
                onChange={(e) => updateRequest(req.id, 'disease', e.target.value)}
                placeholder="Например: Дизартрия"
                className="w-full px-4 py-3 rounded-md border border-zen-border bg-zen-bg focus:outline-none focus:ring-1 focus:ring-zen-red focus:border-zen-red transition-all font-sans"
              />
            </div>
            <div className="w-32">
              <label className="block text-sm font-serif italic text-zen-muted mb-2">
                Количество
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={req.count}
                onChange={(e) => updateRequest(req.id, 'count', parseInt(e.target.value) || 1)}
                className="w-full px-4 py-3 rounded-md border border-zen-border bg-zen-bg focus:outline-none focus:ring-1 focus:ring-zen-red focus:border-zen-red transition-all font-sans"
              />
            </div>
            <div className="pt-7">
              <button
                onClick={() => removeRequest(req.id)}
                disabled={requests.length === 1}
                className="p-3 text-zen-muted hover:text-zen-red disabled:opacity-50 transition-colors rounded-md hover:bg-zen-bg"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}

        <button
          onClick={addRequest}
          className="flex items-center gap-2 text-zen-red hover:text-zen-red-hover font-serif italic px-2 py-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Добавить поле
        </button>

        <div className="pt-8 mt-8 border-t border-zen-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Settings2 className="w-5 h-5 text-zen-muted" />
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="text-sm bg-zen-bg border border-zen-border rounded-md px-4 py-2 focus:outline-none focus:ring-1 focus:ring-zen-red font-sans text-zen-ink"
            >
              {MODELS.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))}
            </select>
          </div>
          
          <button
            onClick={handleGenerate}
            disabled={isGenerating || requests.every(r => !r.disease.trim())}
            className="flex items-center gap-2 bg-zen-red text-white px-8 py-3 rounded-md font-serif tracking-wide hover:bg-zen-red-hover focus:ring-2 focus:ring-offset-2 focus:ring-zen-red disabled:opacity-70 transition-all uppercase text-sm"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Генерация...
              </>
            ) : (
              'Сгенерировать'
            )}
          </button>
        </div>
      </div>

      {results.length > 0 && (
        <div className="space-y-10">
          {results.map((result) => (
            <div key={result.id} className="space-y-6">
              <h3 className="text-2xl font-serif font-bold text-zen-ink flex items-center gap-3 border-b border-zen-border pb-2">
                <span className="w-3 h-3 bg-zen-red rounded-full inline-block"></span>
                {result.disease}
              </h3>
              
              <div className="grid gap-8">
                {result.texts.map((text, index) => (
                  <div key={index} className="bg-zen-paper rounded-md shadow-sm border border-zen-border overflow-hidden flex flex-col">
                    <div className="bg-zen-bg px-6 py-3 border-b border-zen-border flex justify-between items-center">
                      <span className="text-sm font-serif italic text-zen-muted">Вариант {index + 1}</span>
                      <button
                        onClick={() => copyToClipboard(text)}
                        className="flex items-center gap-2 text-sm text-zen-muted hover:text-zen-red transition-colors px-3 py-1.5 rounded-md hover:bg-zen-border/50 font-sans"
                      >
                        <Copy className="w-4 h-4" />
                        Скопировать
                      </button>
                    </div>
                    <textarea
                      value={text}
                      onChange={(e) => updateResultText(result.id, index, e.target.value)}
                      className="w-full p-6 min-h-[300px] resize-y focus:outline-none focus:ring-1 focus:ring-inset focus:ring-zen-red text-zen-ink leading-relaxed font-sans bg-transparent"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
