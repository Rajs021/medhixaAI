import React, { useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { SUBJECT_CATEGORIES } from '../data/demoKnowledgeBase';
import { SubjectCategory } from '../types/medhixa';

interface ExploreConceptsViewProps {
  initialCategory?: SubjectCategory | 'All';
  onSelectTopic: (topicQuery: string) => void;
}

export const ExploreConceptsView: React.FC<ExploreConceptsViewProps> = ({
  initialCategory = 'All',
  onSelectTopic,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<SubjectCategory | 'All'>(initialCategory);
  const [filterText, setFilterText] = useState('');

  const filtered = SUBJECT_CATEGORIES.filter((cat) => {
    const matchesCat = selectedCategory === 'All' || cat.name === selectedCategory;
    const q = filterText.toLowerCase();
    const matchesText =
      !q ||
      cat.name.toLowerCase().includes(q) ||
      cat.description.toLowerCase().includes(q) ||
      cat.sampleTopics.some((t) => t.toLowerCase().includes(q));
    return matchesCat && matchesText;
  });

  return (
    <div className="space-y-6 pb-10">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#4F46E5]">Explore Academic Disciplines</p>
            <h1 className="text-2xl font-bold text-[#0F172A] mt-1">Explore Concepts</h1>
            <p className="text-sm text-[#64748B] mt-1">
              Browse across all 12 subject domains or jump directly to any topic customization workflow.
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter subjects or topics..."
              className="w-full pl-10 pr-3 py-2 text-sm rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#4F46E5]"
            />
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="flex flex-wrap gap-1.5 mt-5 pt-4 border-t border-[#E2E8F0]">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              selectedCategory === 'All'
                ? 'bg-[#4F46E5] text-white'
                : 'bg-[#F8FAFC] text-[#475569] hover:bg-[#EEF2FF] hover:text-[#4F46E5]'
            }`}
          >
            All Subjects
          </button>
          {SUBJECT_CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                selectedCategory === cat.name
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-[#F8FAFC] text-[#475569] hover:bg-[#EEF2FF] hover:text-[#4F46E5]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((cat) => (
          <div key={cat.name} className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden flex flex-col">
            {cat.image && (
              <div className="h-36 bg-[#F8FAFC] border-b border-[#E2E8F0] overflow-hidden">
                <img
                  src={cat.image}
                  alt={cat.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-semibold ${cat.accentBg} ${cat.accentText}`}>
                  {cat.name}
                </span>
                <p className="text-sm text-[#475569] mt-3 leading-relaxed">{cat.description}</p>
              </div>
              <div className="space-y-2 pt-3 border-t border-[#E2E8F0]">
                <p className="text-xs font-semibold text-[#0F172A]">Popular Topics</p>
                {cat.sampleTopics.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => onSelectTopic(topic)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF2FF] text-xs font-medium text-[#0F172A] hover:text-[#4F46E5] transition-colors cursor-pointer"
                  >
                    <span>{topic}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
