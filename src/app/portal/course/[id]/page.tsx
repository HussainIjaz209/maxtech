'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import PrintCertificate from '@/components/PrintCertificate';
import CustomVideoPlayer from '@/components/CustomVideoPlayer';
import { 
  Lock, 
  Unlock, 
  Play, 
  CheckCircle2, 
  FileText, 
  Download, 
  Code, 
  Award, 
  HelpCircle, 
  ArrowLeft, 
  AlertTriangle,
  ChevronRight,
  ExternalLink,
  MessageSquare
} from 'lucide-react';

export default function CourseLearningPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params?.id as string;

  const [student, setStudent] = useState<any>(null);
  const [course, setCourse] = useState<any>(null);
  const [activeLesson, setActiveLesson] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Video player controls
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [resolution, setResolution] = useState('480p');

  // Exam state
  const [examModal, setExamModal] = useState(false);
  const [assessment, setAssessment] = useState<any>(null);
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({});
  const [examResult, setExamResult] = useState<any>(null);
  const [submittingExam, setSubmittingExam] = useState(false);

  // Certificate modal
  const [certificateData, setCertificateData] = useState<any>(null);

  // Comments state
  const [comments, setComments] = useState<Array<{ name: string; text: string; time: string }>>([
    { name: 'Sir Tariq Khan (Teacher)', text: 'Welcome to this class! Please review the practice code after watching the video.', time: '2 days ago' },
    { name: 'Muhammad Bilal', text: 'Thank you Sir! The explanation of lists vs tuples was very clear.', time: 'Yesterday' }
  ]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    fetchCourseDetails();
  }, [courseId]);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      const meRes = await fetch('/api/auth/me').then(r => r.json());
      const studentId = meRes.user?.student?.id;
      setStudent(meRes.user?.student);

      const courseRes = await fetch(`/api/courses/${courseId}?studentId=${studentId || ''}`).then(r => r.json());
      setCourse(courseRes.course);

      // Select first unlocked lesson by default
      if (courseRes.course?.modules) {
        for (const m of courseRes.course.modules) {
          const firstUnlocked = m.lessons?.find((l: any) => !l.isLocked);
          if (firstUnlocked) {
            setActiveLesson(firstUnlocked);
            break;
          }
        }
      }

      // Check if assessment available
      const assessRes = await fetch(`/api/assessments?courseId=${courseId}`);
      if (assessRes.ok) {
        const aData = await assessRes.json();
        setAssessment(aData.assessment);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assessment) return;

    try {
      setSubmittingExam(true);
      const res = await fetch('/api/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assessmentId: assessment.id,
          studentId: student?.id,
          answers: examAnswers
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Exam submission failed');

      setExamResult(data.result);
      if (data.result.certificate) {
        setCertificateData({
          ...data.result.certificate,
          studentName: student?.name,
          courseName: course?.name
        });
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmittingExam(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16">
      <Header user={student ? {
        id: student.userId,
        name: student.name,
        role: 'STUDENT',
        admissionNo: student.admissionNo
      } : null} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => router.push('/portal')}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to My Courses</span>
          </button>

          {assessment && (
            <button
              onClick={() => {
                setExamModal(true);
                setExamResult(null);
                setExamAnswers({});
              }}
              className="px-3.5 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all"
            >
              <Award className="w-4 h-4" />
              <span>Take Final Exam (60% to Pass)</span>
            </button>
          )}
        </div>

        {/* Learning Environment Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Main Content Area (Video, Notes, Comments) */}
          <div className="lg:col-span-8 space-y-4">
            {activeLesson ? (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                
                {/* Video Player or Locked / Pending Video Banner */}
                {activeLesson.isLocked ? (
                  <div className="aspect-video bg-slate-900 flex flex-col items-center justify-center p-6 text-center text-white space-y-3">
                    <div className="w-14 h-14 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center">
                      <Lock className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold">This Lesson is Locked</h3>
                      <p className="text-xs text-slate-400 mt-1 max-w-md">
                        {activeLesson.lockReason || 'Pay your monthly fee to unlock this month’s classes and learning materials.'}
                      </p>
                    </div>
                    <div className="p-3 bg-slate-800 rounded-xl text-xs max-w-sm border border-slate-700">
                      <div className="font-semibold text-emerald-400 mb-1">How to Unlock:</div>
                      <p className="text-[11px] text-slate-300">
                        Please deposit your fee at the Max Tech Office (Mingora Swat) or transfer via JazzCash/Easypaisa to <strong>0346-9470741</strong>.
                      </p>
                    </div>
                  </div>
                ) : activeLesson.videoUrl ? (
                  <CustomVideoPlayer
                    videoUrl={activeLesson.videoUrl}
                    title={activeLesson.title}
                    studentAdmissionNo={student?.admissionNo}
                    studentName={student?.name}
                    durationMins={activeLesson.durationMins || 30}
                  />
                ) : (
                  <div className="bg-gradient-to-br from-slate-900 to-emerald-950 p-6 sm:p-8 text-center text-white border-b border-slate-800 space-y-2">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                      <Play className="w-6 h-6" />
                    </div>
                    <h3 className="text-sm sm:text-base font-bold">Class Lecture Video Not Uploaded Yet</h3>
                    <p className="text-xs text-slate-300 max-w-lg mx-auto">
                      Your instructor will upload the video lecture soon. Read the full Lecture Notes, Practice Code Examples, and Assignment below.
                    </p>
                  </div>
                )}

                {/* Lesson Details & Meta */}
                <div className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        {activeLesson.isDemo && (
                          <span className="text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-2 py-0.5 rounded">
                            Free Demo Class
                          </span>
                        )}
                        <span className="text-xs text-slate-500">
                          Month {activeLesson.monthNumber} • Lesson #{activeLesson.orderIndex}
                        </span>
                      </div>
                      <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                        {activeLesson.title}
                      </h2>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {activeLesson.description || 'In this class, we cover foundational concepts, syntax breakdown, and hands-on laboratory practice.'}
                  </p>

                  {/* Lecture Notes, Code & Assignment Description Blocks */}
                  {!activeLesson.isLocked && (activeLesson.pdfUrl || activeLesson.codeUrl || activeLesson.assignmentUrl) && (
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3 text-xs">
                      {activeLesson.pdfUrl && (
                        <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 space-y-1.5">
                          <div className="flex items-center justify-between font-bold text-emerald-900 dark:text-emerald-200">
                            <span className="flex items-center gap-1.5">
                              <FileText className="w-4 h-4 text-emerald-600" />
                              <span>Lecture Notes &amp; Study Material</span>
                            </span>
                            {(activeLesson.pdfUrl.startsWith('http://') || activeLesson.pdfUrl.startsWith('https://')) && (
                              <a
                                href={activeLesson.pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] underline flex items-center gap-1"
                              >
                                <span>Open Resource</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                          <div className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                            {activeLesson.pdfUrl}
                          </div>
                        </div>
                      )}

                      {activeLesson.codeUrl && (
                        <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5">
                          <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
                            <span className="flex items-center gap-1.5">
                              <Code className="w-4 h-4 text-purple-600" />
                              <span>Practice Code / Examples</span>
                            </span>
                            {(activeLesson.codeUrl.startsWith('http://') || activeLesson.codeUrl.startsWith('https://')) && (
                              <a
                                href={activeLesson.codeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] underline flex items-center gap-1"
                              >
                                <span>Open Repo</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                          <pre className="text-slate-800 dark:text-slate-200 font-mono text-[11px] whitespace-pre-wrap leading-relaxed overflow-x-auto bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                            {activeLesson.codeUrl}
                          </pre>
                        </div>
                      )}

                      {activeLesson.assignmentUrl && (
                        <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 space-y-1.5">
                          <div className="flex items-center justify-between font-bold text-amber-900 dark:text-amber-200">
                            <span className="flex items-center gap-1.5">
                              <Award className="w-4 h-4 text-amber-600" />
                              <span>Assignment / Lab Task</span>
                            </span>
                            {(activeLesson.assignmentUrl.startsWith('http://') || activeLesson.assignmentUrl.startsWith('https://')) && (
                              <a
                                href={activeLesson.assignmentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] underline flex items-center gap-1"
                              >
                                <span>Open Link</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                          <div className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                            {activeLesson.assignmentUrl}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Q&A / Discussion Thread */}
                {!activeLesson.isLocked && (
                  <div className="p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 space-y-3">
                    <h4 className="font-bold text-xs flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                      <MessageSquare className="w-4 h-4 text-emerald-600" />
                      <span>Class Q&A Discussion</span>
                    </h4>

                    <div className="space-y-2.5">
                      {comments.map((c, i) => (
                        <div key={i} className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border text-xs">
                          <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white mb-0.5">
                            <span>{c.name}</span>
                            <span className="text-[10px] text-slate-400 font-normal">{c.time}</span>
                          </div>
                          <p className="text-slate-600 dark:text-slate-300">{c.text}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        placeholder="Ask a question or post your solution..."
                        value={newComment}
                        onChange={e => setNewComment(e.target.value)}
                        className="flex-1 p-2 rounded-xl border bg-white dark:bg-slate-800 text-xs"
                      />
                      <button
                        onClick={() => {
                          if (!newComment.trim()) return;
                          setComments([...comments, { name: student?.name || 'Student', text: newComment, time: 'Just now' }]);
                          setNewComment('');
                        }}
                        className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
                      >
                        Post
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs">
                Select a class from the course outline to begin studying.
              </div>
            )}
          </div>

          {/* Sidebar Course Outline & Access Locks */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-1">
                Course Syllabus Outline
              </h3>
              <p className="text-[11px] text-slate-500 mb-3">
                First 3 classes are Free Demo classes.
              </p>

              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                {course?.modules?.map((module: any) => (
                  <div key={module.id} className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                    <div className="bg-slate-50 dark:bg-slate-800/80 p-2.5 font-bold text-xs text-slate-800 dark:text-slate-200 border-b">
                      {module.title}
                    </div>

                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {module.lessons?.map((lesson: any) => {
                        const isCurrent = activeLesson?.id === lesson.id;
                        return (
                          <button
                            key={lesson.id}
                            onClick={() => setActiveLesson(lesson)}
                            className={`w-full text-left p-3 flex items-start justify-between gap-2 text-xs transition-colors ${
                              isCurrent
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-bold'
                                : 'hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              {lesson.isLocked ? (
                                <Lock className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                              ) : lesson.isDemo ? (
                                <Play className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              ) : (
                                <Unlock className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                              )}
                              <div>
                                <div className="leading-tight">{lesson.title}</div>
                                <div className="text-[10px] text-slate-400 mt-0.5">
                                  {lesson.durationMins || 30} mins {lesson.isDemo && '• Free Demo'}
                                </div>
                              </div>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-1" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* End of Course Assessment Modal (Requirement 13) */}
        {examModal && assessment && (
          <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 border shadow-2xl my-auto space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {assessment.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Institute Certification Standard: At least <strong>60% marks</strong> required to qualify.
                  </p>
                </div>
                <button onClick={() => setExamModal(false)}>✕</button>
              </div>

              {examResult ? (
                /* Exam Result View */
                <div className="text-center py-6 space-y-4">
                  {examResult.passed ? (
                    <div className="space-y-3">
                      <div className="inline-flex w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 items-center justify-center">
                        <Award className="w-9 h-9" />
                      </div>
                      <h4 className="text-xl font-black text-emerald-700">
                        Congratulations! You Passed!
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        Score: <strong>{examResult.scorePercent}%</strong> ({examResult.marksObtained}/{examResult.totalMarks} questions correct) • Grade: <strong>{examResult.grade}</strong>
                      </p>
                      <div className="pt-3">
                        <button
                          onClick={() => {
                            setExamModal(false);
                            setCertificateData({
                              ...examResult.certificate,
                              studentName: student?.name,
                              courseName: course?.name
                            });
                          }}
                          className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs shadow-lg flex items-center gap-2 mx-auto"
                        >
                          <Award className="w-4 h-4" />
                          <span>View & Download Certificate</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="inline-flex w-16 h-16 rounded-full bg-rose-100 text-rose-700 items-center justify-center">
                        <AlertTriangle className="w-9 h-9" />
                      </div>
                      <h4 className="text-xl font-black text-rose-700">
                        Passing Standard Not Met
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        You scored <strong>{examResult.scorePercent}%</strong>. At least 60% marks is required for certification. Please review the lessons and retake the exam.
                      </p>
                      <button
                        onClick={() => {
                          setExamResult(null);
                          setExamAnswers({});
                        }}
                        className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
                      >
                        Retake Exam
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* Questions Form */
                <form onSubmit={handleExamSubmit} className="space-y-5 max-h-[500px] overflow-y-auto pr-2">
                  {assessment.questions?.map((q: any, idx: number) => (
                    <div key={q.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs space-y-2">
                      <div className="font-bold text-slate-900 dark:text-white">
                        Q{idx + 1}. {q.questionText}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {['A', 'B', 'C', 'D'].map(opt => {
                          const optionText = q[`option${opt}`];
                          const isSelected = examAnswers[q.id] === opt;
                          return (
                            <label
                              key={opt}
                              className={`p-2 rounded-lg border cursor-pointer flex items-center gap-2 transition-all ${
                                isSelected
                                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 font-semibold text-emerald-900 dark:text-emerald-200'
                                  : 'border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-700'
                              }`}
                            >
                              <input
                                type="radio"
                                name={q.id}
                                value={opt}
                                checked={isSelected}
                                onChange={() => setExamAnswers({ ...examAnswers, [q.id]: opt })}
                                className="text-emerald-600 focus:ring-emerald-500"
                              />
                              <span><strong>{opt}.</strong> {optionText}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  <div className="flex justify-between items-center pt-3 border-t">
                    <span className="text-xs text-slate-500">
                      Answered: {Object.keys(examAnswers).length} / {assessment.questions?.length}
                    </span>
                    <button
                      type="submit"
                      disabled={submittingExam || Object.keys(examAnswers).length === 0}
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow disabled:opacity-50"
                    >
                      {submittingExam ? 'Grading...' : 'Submit Answers & Calculate Score'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

      </main>

      {/* Printable Certificate Modal */}
      {certificateData && (
        <PrintCertificate
          certificate={certificateData}
          onClose={() => setCertificateData(null)}
        />
      )}
    </div>
  );
}
