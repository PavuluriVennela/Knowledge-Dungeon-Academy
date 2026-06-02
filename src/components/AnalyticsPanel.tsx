import { PlayerState, Course } from "../types";
import { 
  Award, 
  BarChart4, 
  TrendingUp, 
  CheckCircle, 
  XSquare, 
  Compass, 
  Gauge, 
  Calendar,
  AlertCircle
} from "lucide-react";

interface AnalyticsPanelProps {
  playerState: PlayerState;
  courses: Course[];
  answerLog: { questionId: string; courseId: string; title: string; correct: boolean; timestamp: string }[];
}

export default function AnalyticsPanel({ playerState, courses, answerLog }: AnalyticsPanelProps) {
  const { stats } = playerState;

  // Compute answers per course
  const courseMetrics = courses.map(course => {
    const courseLogs = answerLog.filter(log => log.courseId === course.id);
    const correct = courseLogs.filter(log => log.correct).length;
    const total = courseLogs.length;
    const rate = total > 0 ? Math.round((correct / total) * 100) : 0;
    
    // Determine weak areas inside this course
    const failedQuestions = courseLogs.filter(log => !log.correct);
    const weakTopics = Array.from(new Set(failedQuestions.map(f => f.title)));

    return {
      id: course.id,
      title: course.title,
      total,
      correct,
      rate,
      weakTopics: weakTopics.slice(0, 2)
    };
  });

  // Calculate global correctness rate
  const totalLogged = answerLog.length;
  const totalCorrect = answerLog.filter(l => l.correct).length;
  const globalRate = totalLogged > 0 ? Math.round((totalCorrect / totalLogged) * 100) : 0;

  // Determine strengths and weaknesses for UI display
  const strengths = courseMetrics.filter(m => m.rate >= 75 && m.total > 0);
  const weaknesses = courseMetrics.filter(m => m.rate < 75 && m.total > 0 || (m.weakTopics.length > 0));

  return (
    <div className="space-y-6" id="academy-analytics-tab">
      {/* Overview Metric Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div id="metric-xp" className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-mono text-slate-500 uppercase tracking-widest">Global Rank XP</p>
            <p className="text-3xl font-sans font-bold text-slate-100 mt-1">{stats.xp}</p>
            <p className="text-xs text-indigo-400 mt-1 font-mono">Level {stats.level} Mage</p>
          </div>
          <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
            <TrendingUp size={24} />
          </div>
        </div>

        <div id="metric-rate" className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-mono text-slate-500 uppercase tracking-widest">Accuracy Rate</p>
            <p className="text-3xl font-sans font-bold text-emerald-400 mt-1">{globalRate}%</p>
            <p className="text-xs text-slate-400 mt-1 font-mono">
              {totalCorrect}/{totalLogged} Correct replies
            </p>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
            <CheckCircle size={24} />
          </div>
        </div>

        <div id="metric-consecutive" className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-mono text-slate-500 uppercase tracking-widest">High Streak</p>
            <p className="text-3xl font-sans font-bold text-amber-500 mt-1">{stats.consecutiveCorrect}</p>
            <p className="text-xs text-slate-400 mt-1 font-mono">Consecutive answers</p>
          </div>
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500">
            <Gauge size={24} />
          </div>
        </div>

        <div id="metric-achievements" className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-mono text-slate-500 uppercase tracking-widest">Badges Earned</p>
            <p className="text-3xl font-sans font-bold text-purple-400 mt-1">
              {playerState.badges.filter(b => b.unlockedAt).length}
            </p>
            <p className="text-xs text-slate-400 mt-1 font-mono">
              Out of {playerState.badges.length} available
            </p>
          </div>
          <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
            <Award size={24} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Course Proficiency Charts */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6" id="course-mastery-card">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-serif italic text-lg text-slate-100 font-black">Course Dungeon Mastery</h3>
              <p className="text-xs text-slate-400 font-mono">Detailed diagnostic proficiency overview</p>
            </div>
            <BarChart4 className="text-slate-500" size={20} />
          </div>

          <div className="space-y-5">
            {courseMetrics.map(metric => {
              const unlockedL = playerState.completedLevels.filter((lvlId) => lvlId.startsWith(metric.id)).length;
              const totalL = courses.find(c => c.id === metric.id)?.levels.length || 0;
              const completionPercentage = totalL > 0 ? Math.round((unlockedL / totalL) * 100) : 0;

              return (
                <div key={metric.id} className="border border-slate-800/80 p-4 rounded-xl bg-slate-950/40">
                  <div className="flex justify-between items-center mb-2">
                    <div>
                      <span className="text-sm font-bold text-slate-300">{metric.title}</span>
                      <span className="ml-2 text-xs text-slate-500 font-mono">
                        ({unlockedL}/{totalL} Rooms cleared)
                      </span>
                    </div>
                    <span className={`text-xs font-mono px-2 py-0.5 rounded ${
                      metric.rate >= 80 ? "bg-emerald-500/10 text-emerald-400" :
                      metric.rate >= 50 ? "bg-amber-500/10 text-amber-400" :
                      metric.total === 0 ? "bg-slate-800 text-slate-400" : "bg-rose-500/10 text-rose-400"
                    }`}>
                      {metric.total === 0 ? "No Data" : `${metric.rate}% Accuracy`}
                    </span>
                  </div>

                  {/* Progress lines */}
                  <div className="grid grid-cols-2 gap-4 my-2">
                    <div>
                      <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                        <span>Room Progress</span>
                        <span>{completionPercentage}%</span>
                      </div>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                          style={{ width: `${completionPercentage}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                        <span>Question Accuracy</span>
                        <span>{metric.rate}%</span>
                      </div>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                          style={{ width: `${metric.rate}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Highlights/Weakspots inside this course */}
                  {metric.weakTopics.length > 0 && (
                    <div className="mt-2 flex items-center space-x-2 text-[10.5px] text-amber-500 font-mono">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>Re-study Recommended: {metric.weakTopics.join(", ")}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Weakness & Adaptation Diagnosis */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6" id="diagnostic-conclusions">
            <h3 className="font-serif italic text-base text-slate-100 mb-4 flex items-center gap-2 font-black">
              <Compass size={18} className="text-indigo-400" />
              Intelligence Diagnosis
            </h3>

            {totalLogged === 0 ? (
              <div className="text-center py-6">
                <AlertCircle size={32} className="mx-auto text-slate-600 mb-2" />
                <p className="text-xs text-slate-400 font-mono">Not enough dungeon runs logged to compile diagnostic analyses yet. Attack some levels first!</p>
              </div>
            ) : (
              <div className="space-y-4 text-xs font-mono">
                {/* Strength report */}
                <div>
                  <span className="text-slate-400 block mb-1 uppercase text-[10px] tracking-wider">Strongest Corridors</span>
                  {strengths.length > 0 ? (
                    <div className="space-y-1.5">
                      {strengths.map(s => (
                        <div key={s.id} className="flex items-center space-x-2 text-emerald-400">
                          <CheckCircle size={14} className="shrink-0" />
                          <span>{s.title} Mastery ({s.rate}% correct)</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500 text-[11px]">No high proficiency domains detected. Stay concentrated!</p>
                  )}
                </div>

                {/* Weakness report */}
                <hr className="border-slate-800" />
                <div>
                  <span className="text-slate-400 block mb-1 uppercase text-[10px] tracking-wider">Weak Areas & Gaps</span>
                  {weaknesses.length > 0 ? (
                    <div className="space-y-2">
                      {weaknesses.map(w => (
                        <div key={w.id} className="text-rose-400 border border-rose-950/50 bg-rose-950/10 p-2 rounded">
                          <div className="flex items-center space-x-2 font-bold mb-1">
                            <XSquare size={14} className="shrink-0" />
                            <span>{w.title} Problems</span>
                          </div>
                          <span className="text-slate-400 text-[10px] block leading-relaxed">
                            Vulnerable in: {w.weakTopics.length > 0 ? w.weakTopics.join(", ") : "Sub-challenge speed"}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-emerald-400 flex items-center space-x-2">
                      <CheckCircle size={14} />
                      <span>Congratulations! No fatal conceptual vulnerabilities detected.</span>
                    </div>
                  )}
                </div>

                {/* Adaptive Difficulty feedback */}
                <hr className="border-slate-800" />
                <div>
                  <span className="text-slate-400 block mb-1 uppercase text-[10px] tracking-wider">Adaptive Dungeon Tuner</span>
                  <div className="p-3 rounded-lg border border-slate-800 bg-slate-950/50">
                    <div className="flex justify-between text-[11px] mb-1 text-slate-300">
                      <span>Dungeon Difficulty:</span>
                      <span className="font-bold text-indigo-400">
                        {playerState.difficultyMultiplier === 1.0 ? "Normal Level" :
                         playerState.difficultyMultiplier > 1.0 ? "Enhanced Hero (Hard)" : "Novice Guardian (Easy)"}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Streak Multiplier:</span>
                      <span className="font-bold text-amber-400">{playerState.difficultyMultiplier}x Score</span>
                    </div>
                    <p className="text-[10px] leading-relaxed text-slate-500 mt-2">
                      The analyzer dynamically adjusts. Answer correctly sequentially to summon harder mobs with higher score rewards!
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-xs font-mono space-y-3">
            <h4 className="font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
              <Calendar size={13} className="text-indigo-400" />
              Adventure Logs Daily Feed
            </h4>
            {answerLog.length === 0 ? (
              <p className="text-slate-500">Every answers will be recorded chronologically.</p>
            ) : (
              <div className="max-h-[140px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {answerLog.slice().reverse().map((log, i) => (
                  <div key={i} className="flex justify-between items-center border-b border-slate-800/50 pb-1.5 text-[11px]">
                    <span className="text-slate-400 truncate max-w-[140px]">{log.title}</span>
                    <span className={log.correct ? "text-emerald-400" : "text-rose-400"}>
                      {log.correct ? "DEFEATED" : "FUMBLED"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
