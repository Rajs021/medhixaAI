import React, { useEffect, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Copy,
  FileText,
  LogOut,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Target,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { groupsApi } from '../services/backend';
import { StudentUser, StudyGroupSummary } from '../types/medhixa';

interface CollaborativeLearningViewProps {
  currentUser: StudentUser | null;
  onOpenAuth: () => void;
  onToast: (msg: string) => void;
}

export const CollaborativeLearningView: React.FC<CollaborativeLearningViewProps> = ({
  currentUser,
  onOpenAuth,
  onToast,
}) => {
  const [groups, setGroups] = useState<StudyGroupSummary[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [groupDetail, setGroupDetail] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Create / Join forms
  const [showCreate, setShowCreate] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [groupObjectives, setGroupObjectives] = useState('');
  const [groupSubjects, setGroupSubjects] = useState('Computer Science');
  const [inviteCodeInput, setInviteCodeInput] = useState('');

  // Room tabs
  const [activeTab, setActiveTab] = useState<'discussion' | 'notes' | 'challenges' | 'ai'>('discussion');
  const [msgInput, setMsgInput] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [challengeTitle, setChallengeTitle] = useState('');
  const [challengeTopic, setChallengeTopic] = useState('');

  // Group AI Assistant
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiMode, setAiMode] = useState<'explain' | 'summarize' | 'quiz' | 'study_plan'>('explain');
  const [aiReply, setAiReply] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const loadGroups = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const res = await groupsApi.list();
      setGroups(res.groups);
      if (res.groups.length > 0 && !selectedGroupId) {
        setSelectedGroupId(res.groups[0].id);
      }
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to load study groups.');
    } finally {
      setLoading(false);
    }
  };

  const loadDetail = async (groupId: string) => {
    try {
      const detail = await groupsApi.getDetail(groupId);
      setGroupDetail(detail);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to load group details.');
    }
  };

  useEffect(() => {
    if (currentUser) {
      loadGroups();
    } else {
      setGroups([]);
      setSelectedGroupId(null);
      setGroupDetail(null);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser && selectedGroupId) {
      loadDetail(selectedGroupId);
    }
  }, [selectedGroupId, currentUser]);

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto py-16 px-4 text-center">
        <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
          <Users className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Collaborative Learning</h2>
        <p className="text-slate-600 text-sm mb-6">
          Sign in to create or join study groups, share notes, tackle group challenges, and use the AI Group Learning Assistant. Your individual quiz scores and mastery remain private.
        </p>
        <button
          onClick={onOpenAuth}
          className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
        >
          Sign In / Create Account
        </button>
      </div>
    );
  }

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await groupsApi.create({
        name: groupName,
        description: groupDesc,
        objectives: groupObjectives,
        subjects: groupSubjects.split(',').map((s) => s.trim()).filter(Boolean),
      });
      onToast(`Study group created! Invite code: ${res.inviteCode}`);
      setGroupName('');
      setGroupDesc('');
      setGroupObjectives('');
      setShowCreate(false);
      await loadGroups();
      setSelectedGroupId(res.id);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to create group.');
    }
  };

  const handleJoinGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await groupsApi.join(inviteCodeInput);
      onToast(res.alreadyMember ? `Already a member of ${res.name}` : `Joined ${res.name}!`);
      setInviteCodeInput('');
      await loadGroups();
      setSelectedGroupId(res.id);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Invalid invite code.');
    }
  };

  const handleLeaveGroup = async () => {
    if (!selectedGroupId) return;
    try {
      await groupsApi.leave(selectedGroupId);
      onToast('Left study group.');
      setSelectedGroupId(null);
      setGroupDetail(null);
      await loadGroups();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to leave group.');
    }
  };

  const handlePostDiscussion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroupId || !msgInput.trim()) return;
    try {
      await groupsApi.postDiscussion(selectedGroupId, msgInput.trim());
      setMsgInput('');
      await loadDetail(selectedGroupId);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to post message.');
    }
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroupId || !noteTitle.trim() || !noteContent.trim()) return;
    try {
      await groupsApi.createNote(selectedGroupId, noteTitle.trim(), noteContent.trim());
      setNoteTitle('');
      setNoteContent('');
      onToast('Shared note added.');
      await loadDetail(selectedGroupId);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save note.');
    }
  };

  const handleCreateChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroupId || !challengeTitle.trim() || !challengeTopic.trim()) return;
    try {
      await groupsApi.createChallenge(selectedGroupId, {
        title: challengeTitle.trim(),
        topic: challengeTopic.trim(),
      });
      setChallengeTitle('');
      setChallengeTopic('');
      onToast('Group challenge created.');
      await loadDetail(selectedGroupId);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to create challenge.');
    }
  };

  const handleAiAssist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroupId) return;
    setAiLoading(true);
    try {
      const res = await groupsApi.aiAssist(selectedGroupId, aiPrompt, aiMode);
      setAiReply(res.reply);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Group AI Assistant failed.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Collaborative Learning</h1>
          <p className="text-sm text-slate-600">
            Study together in shared rooms while keeping your individual mastery & quiz scores private.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <form onSubmit={handleJoinGroup} className="flex items-center gap-2">
            <input
              type="text"
              value={inviteCodeInput}
              onChange={(e) => setInviteCodeInput(e.target.value)}
              placeholder="Invite code..."
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl w-36 uppercase"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 flex items-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" /> Join
            </button>
          </form>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> New Group
          </button>
        </div>
      </div>

      {showCreate && (
        <form onSubmit={handleCreateGroup} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="font-semibold text-slate-900">Create a Study Group</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Group Name (e.g., OS Exam Prep)"
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              value={groupSubjects}
              onChange={(e) => setGroupSubjects(e.target.value)}
              placeholder="Subjects (comma-separated)"
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <input
            type="text"
            value={groupDesc}
            onChange={(e) => setGroupDesc(e.target.value)}
            placeholder="Short description"
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />
          <input
            type="text"
            value={groupObjectives}
            onChange={(e) => setGroupObjectives(e.target.value)}
            placeholder="Group learning objectives"
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm text-slate-600">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold">
              Create Group
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="p-8 text-center text-slate-500 text-sm">Loading study groups...</div>
      ) : groups.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">You haven't joined any study groups yet.</h3>
          <p className="text-sm text-slate-500 mt-1">Create a new group or enter an invitation code above to collaborate.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Group List */}
          <div className="lg:col-span-4 space-y-3">
            {groups.map((g) => (
              <button
                key={g.id}
                onClick={() => setSelectedGroupId(g.id)}
                className={`w-full text-left p-4 rounded-2xl border transition ${
                  selectedGroupId === g.id
                    ? 'bg-indigo-50 border-indigo-200'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{g.name}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {g.member_count} members
                  </span>
                </div>
                {g.description && <p className="text-xs text-slate-500 mt-1 line-clamp-2">{g.description}</p>}
              </button>
            ))}
          </div>

          {/* Active Group Room */}
          <div className="lg:col-span-8">
            {groupDetail ? (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{groupDetail.group.name}</h2>
                    <p className="text-xs text-slate-500">{groupDetail.group.objectives || groupDetail.group.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(groupDetail.group.invite_code);
                        onToast(`Copied invite code: ${groupDetail.group.invite_code}`);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-mono flex items-center gap-1.5 hover:bg-slate-200"
                    >
                      <Copy className="w-3.5 h-3.5" /> {groupDetail.group.invite_code}
                    </button>
                    <button
                      onClick={handleLeaveGroup}
                      className="px-3 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 text-xs font-medium flex items-center gap-1"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Leave
                    </button>
                  </div>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-slate-100 px-4 gap-2 overflow-x-auto">
                  {[
                    { id: 'discussion', label: 'Discussion', icon: MessageSquare },
                    { id: 'notes', label: 'Shared Notes', icon: FileText },
                    { id: 'challenges', label: 'Challenges', icon: Target },
                    { id: 'ai', label: 'Group AI Assistant', icon: Bot },
                  ].map((t) => {
                    const Icon = t.icon;
                    return (
                      <button
                        key={t.id}
                        onClick={() => setActiveTab(t.id as any)}
                        className={`px-3 py-3 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition ${
                          activeTab === t.id
                            ? 'border-indigo-600 text-indigo-600'
                            : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        <Icon className="w-4 h-4" /> {t.label}
                      </button>
                    );
                  })}
                </div>

                <div className="p-5">
                  {activeTab === 'discussion' && (
                    <div className="space-y-4">
                      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                        {groupDetail.discussions.length === 0 ? (
                          <p className="text-sm text-slate-400 text-center py-6">No discussions yet. Start the conversation!</p>
                        ) : (
                          groupDetail.discussions.map((d: any) => (
                            <div key={d.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                                <span className="font-semibold text-slate-800">{d.author_name}</span>
                                <span>{new Date(d.created_at).toLocaleString()}</span>
                              </div>
                              <p className="text-sm text-slate-700">{d.message}</p>
                            </div>
                          ))
                        )}
                      </div>
                      <form onSubmit={handlePostDiscussion} className="flex gap-2">
                        <input
                          type="text"
                          value={msgInput}
                          onChange={(e) => setMsgInput(e.target.value)}
                          placeholder="Share a thought, question, or explanation..."
                          className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl"
                        />
                        <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold flex items-center gap-1">
                          <Send className="w-4 h-4" /> Send
                        </button>
                      </form>
                    </div>
                  )}

                  {activeTab === 'notes' && (
                    <div className="space-y-4">
                      <form onSubmit={handleCreateNote} className="space-y-2 bg-slate-50 p-3 rounded-xl">
                        <input
                          type="text"
                          value={noteTitle}
                          onChange={(e) => setNoteTitle(e.target.value)}
                          placeholder="Note title..."
                          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                        />
                        <textarea
                          value={noteContent}
                          onChange={(e) => setNoteContent(e.target.value)}
                          placeholder="Write shared study notes..."
                          rows={2}
                          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                        />
                        <button type="submit" className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold">
                          Share Note
                        </button>
                      </form>
                      <div className="space-y-2">
                        {groupDetail.notes.map((n: any) => (
                          <div key={n.id} className="p-3 rounded-xl border border-slate-200">
                            <div className="flex items-center justify-between">
                              <h4 className="font-semibold text-sm text-slate-900">{n.title}</h4>
                              {n.user_id === currentUser.id && (
                                <button
                                  onClick={async () => {
                                    await groupsApi.deleteNote(selectedGroupId!, n.id);
                                    loadDetail(selectedGroupId!);
                                  }}
                                  className="text-slate-400 hover:text-rose-600"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 mb-1">By {n.author_name}</p>
                            <p className="text-sm text-slate-700 whitespace-pre-wrap">{n.content}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === 'challenges' && (
                    <div className="space-y-4">
                      <form onSubmit={handleCreateChallenge} className="flex flex-wrap gap-2 bg-slate-50 p-3 rounded-xl">
                        <input
                          type="text"
                          value={challengeTitle}
                          onChange={(e) => setChallengeTitle(e.target.value)}
                          placeholder="Challenge title..."
                          className="flex-1 min-w-[160px] px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                        />
                        <input
                          type="text"
                          value={challengeTopic}
                          onChange={(e) => setChallengeTopic(e.target.value)}
                          placeholder="Topic..."
                          className="w-40 px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                        />
                        <button type="submit" className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold">
                          Add Challenge
                        </button>
                      </form>
                      <div className="space-y-2">
                        {groupDetail.challenges.map((c: any) => {
                          const completedBy: string[] = JSON.parse(c.completed_by_json || '[]');
                          const done = completedBy.includes(currentUser.id);
                          return (
                            <div key={c.id} className="p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                              <div>
                                <div className="font-semibold text-sm text-slate-900">{c.title}</div>
                                <div className="text-xs text-slate-500">Topic: {c.topic} • {completedBy.length} completed</div>
                              </div>
                              <button
                                onClick={async () => {
                                  await groupsApi.completeChallenge(selectedGroupId!, c.id);
                                  loadDetail(selectedGroupId!);
                                }}
                                disabled={done}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 ${
                                  done ? 'bg-emerald-50 text-emerald-700' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                                }`}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" /> {done ? 'Completed' : 'Mark Done'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {activeTab === 'ai' && (
                    <div className="space-y-4">
                      <form onSubmit={handleAiAssist} className="space-y-3">
                        <div className="flex flex-wrap gap-2">
                          {[
                            { id: 'explain', label: 'Explain Concept' },
                            { id: 'summarize', label: 'Summarize Discussion' },
                            { id: 'quiz', label: 'Group Quiz' },
                            { id: 'study_plan', label: 'Study Plan' },
                          ].map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setAiMode(m.id as any)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                                aiMode === m.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {m.label}
                            </button>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={aiPrompt}
                            onChange={(e) => setAiPrompt(e.target.value)}
                            placeholder="Ask the Group AI Assistant..."
                            className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl"
                          />
                          <button
                            type="submit"
                            disabled={aiLoading}
                            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold flex items-center gap-1.5 disabled:opacity-60"
                          >
                            <Sparkles className="w-4 h-4" /> {aiLoading ? 'Thinking...' : 'Ask AI'}
                          </button>
                        </div>
                      </form>
                      {aiReply && (
                        <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-100 text-sm text-slate-800 whitespace-pre-wrap">
                          {aiReply}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};
