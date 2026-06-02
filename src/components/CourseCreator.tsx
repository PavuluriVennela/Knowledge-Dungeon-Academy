import { useState } from "react";
import { Course, Level, Question } from "../types";
import { 
  Hammer, 
  Plus, 
  Trash2, 
  Save, 
  Play, 
  CheckCircle,
  HelpCircle
} from "lucide-react";

interface CourseCreatorProps {
  courses: Course[];
  onAddCourse: (newCourse: Course) => void;
  onDeleteCourse: (courseId: string) => void;
}

export default function CourseCreator({ courses, onAddCourse, onDeleteCourse }: CourseCreatorProps) {
  // Preset demo custom course to allow 1-click test creation
  const demoCourse: Course = {
    id: `custom-se-${Date.now()}`,
    title: "Software Engineering 🏗️",
    category: "Processes",
    description: "Battle agile sprints, resolve merge conflicts, and purge legacy spaghetti code.",
    iconName: "Hammer",
    difficulty: "Intermediate",
    levels: [
      {
        id: `custom-lev-1-${Date.now()}`,
        title: "The Agile Sprint Vault",
        description: "Survive scrum estimations, standups, and scope creeps.",
        isBoss: false,
        monsterName: "Scope Monster Creep",
        monsterMaxHp: 90,
        monsterHp: 90,
        rewardGold: 100,
        rewardXp: 150,
        questions: [
          {
            id: `custom-q-1-${Date.now()}`,
            text: "What does a 'velocity' chart measure inside standard Agile Scrum boards?",
            options: [
              "Processor clock instruction speeds",
              "The average amount of story points a team delivers during a sprint",
              "The latency rate of network deployment builds",
              "The number of lines of code written per engineer hour"
            ],
            correctIndex: 1,
            explanation: "In Scrum, velocity measures how many product backlog story points a team successfully delivers inside a predefined sprint window.",
            points: 25,
            damage: 30
          },
          {
            id: `custom-q-2-${Date.now()}`,
            text: "In Git, what occurs during a 'Merge Conflict' state?",
            options: [
              "Two users modify overlapping code lines in the same file; Git cannot auto-choose which to keep",
              "The project build crashes on launch",
              "The server loses connection to the repository",
              "Your license keys expire"
            ],
            correctIndex: 0,
            explanation: "Merge conflicts happen when Git detects conflicting adjustments, prompting the developer to edit manually to choose the correct outcome.",
            points: 25,
            damage: 30
          }
        ]
      },
      {
        id: `custom-lev-boss-${Date.now()}`,
        title: "The Legacy Monolith Core [BOSS]",
        description: "The giant spaghetti dragon commands millions of lines of un-refactored modular loops.",
        isBoss: true,
        monsterName: "Spaghetti Code Golem",
        monsterMaxHp: 180,
        monsterHp: 180,
        rewardGold: 250,
        rewardXp: 400,
        questions: [
          {
            id: `custom-q-3-${Date.now()}`,
            text: "What does the Single Responsibility Principle (SRP) dictate among modular components?",
            options: [
              "A class should handle all data parsing logic",
              "A class/function should have only one reason to change, handling a single core task",
              "Programs should run on single multi-core CPUs only",
              "Only one engineer should own specific library files"
            ],
            correctIndex: 1,
            explanation: "SRP, part of SOLID, mandates that a module should serve a singular primary purpose. This decouples logic and streamlines edits.",
            points: 50,
            damage: 60
          }
        ]
      }
    ]
  };

  const [title, setTitle] = useState("Database Systems");
  const [category, setCategory] = useState("Theory");
  const [description, setDescription] = useState("Plunge into index nodes, join pipelines, write locks, and conquer SQL wizards.");
  const [difficulty, setDifficulty] = useState<Course["difficulty"]>("Intermediate");
  const [iconName, setIconName] = useState("Database");

  const [levels, setLevels] = useState<Level[]>([
    {
      id: "cust-lvl-1",
      title: "Index Trees exploration",
      description: "Battle B+ tree block splits and leaf scans.",
      isBoss: false,
      monsterName: "Leaky Leaf Imp",
      monsterMaxHp: 80,
      monsterHp: 80,
      rewardGold: 80,
      rewardXp: 120,
      questions: [
        {
          id: "cust-q-1",
          text: "What is the primary advantage of a B+ Tree index over a simple Binary Search Tree in databases?",
          options: [
            "B+ Trees consume significantly less disk memory space",
            "B+ Trees have massive fan-out, reducing disk I/O reads via shallow node levels",
            "B+ Trees have a faster worst-case Big-O runtime complex of O(1)",
            "All keys reside directly inside roots only"
          ],
          correctIndex: 1,
          explanation: "Disk accesses are slow. B+ Trees group many keys in individual nodes. A fan-out of 100+ means billions of entries can be searched in only 3 or 4 disk index hops.",
          points: 30,
          damage: 40
        }
      ]
    }
  ]);

  const [alert, setAlert] = useState("");
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);

  const addEmptyLevel = () => {
    const isNextBoss = levels.length > 0 && !levels[levels.length - 1].isBoss ? false : false;
    const newLvl: Level = {
      id: `cust-lvl-${Date.now()}`,
      title: isNextBoss ? "The Schema Destroyer [BOSS]" : `Topic Corridor ${levels.length + 1}`,
      description: "Navigate some difficult database constraints.",
      isBoss: isNextBoss,
      monsterName: isNextBoss ? "Db Transaction Dragon" : "Query Ghoul",
      monsterMaxHp: isNextBoss ? 180 : 100,
      monsterHp: isNextBoss ? 180 : 100,
      rewardGold: isNextBoss ? 200 : 100,
      rewardXp: isNextBoss ? 350 : 150,
      questions: [
        {
          id: `cust-q-${Date.now()}`,
          text: "What does the 'A' representing ACID principles stand for in transactions?",
          options: [
            "Algorithm optimization pipelines",
            "Atomicity: Either the whole transaction completes, or nothing at all",
            "Alignment constraints in memory structures",
            "Allocation registers on caches"
          ],
          correctIndex: 1,
          explanation: "Atomicity ensures incomplete edits are aborted fully to keep DB consistency secure.",
          points: 25,
          damage: 30
        }
      ]
    };
    setLevels([...levels, newLvl]);
  };

  const removeLevel = (index: number) => {
    if (levels.length <= 1) {
      setAlert("A course must have at least one corridor! Keep the path constructable.");
      return;
    }
    setLevels(levels.filter((_, i) => i !== index));
    setAlert("");
  };

  const updateLevel = (index: number, field: keyof Level, val: any) => {
    const next = [...levels];
    next[index] = { ...next[index], [field]: val };
    setLevels(next);
  };

  const addQuestionToLevel = (levelIndex: number) => {
    const next = [...levels];
    const newQ: Question = {
      id: `cust-q-${Date.now()}-${Math.random()}`,
      text: "Is SQL a declarative or procedural computer language by standard rules?",
      options: [
        "Procedural: You explain the code pathways to fetch rows step by step",
        "Declarative: You declare what data columns you need, leaving planning to engines",
        "Functional: Constructed around pure closures",
        "Low-level ASM script interface"
      ],
      correctIndex: 1,
      explanation: "Users write declarative queries, and the DB Optimizer selects dynamic routes automatically.",
      points: 20,
      damage: 25
    };
    next[levelIndex].questions.push(newQ);
    setLevels(next);
  };

  const removeQuestionFromLevel = (levelIndex: number, qIndex: number) => {
    const next = [...levels];
    if (next[levelIndex].questions.length <= 1) {
      setAlert("Each level corridor requires at least 1 question to confront the monster!");
      return;
    }
    next[levelIndex].questions = next[levelIndex].questions.filter((_, idx) => idx !== qIndex);
    setLevels(next);
    setAlert("");
  };

  const updateQuestion = (levelIndex: number, qIndex: number, field: keyof Question, val: any) => {
    const next = [...levels];
    const qList = [...next[levelIndex].questions];
    qList[qIndex] = { ...qList[qIndex], [field]: val };
    next[levelIndex].questions = qList;
    setLevels(next);
  };

  const updateQuestionOption = (levelIndex: number, qIndex: number, optIndex: number, val: string) => {
    const next = [...levels];
    const qList = [...next[levelIndex].questions];
    const opts = [...qList[qIndex].options];
    opts[optIndex] = val;
    qList[qIndex].options = opts;
    next[levelIndex].questions = qList;
    setLevels(next);
  };

  const handleForgeCustom = () => {
    if (!title.trim() || !description.trim()) {
      setAlert("Ensure the title and description are configured!");
      return;
    }

    const compiledCourse: Course = {
      id: `custom-${title.toLowerCase().replace(/[^a-z0-9]/g, "-")}-${Date.now()}`,
      title: title.trim(),
      category: category,
      description: description.trim(),
      iconName: iconName,
      difficulty: difficulty,
      levels: levels.map((lvl, index) => ({
        ...lvl,
        id: `custom-lvl-${index}-${Date.now()}`,
        isBoss: index === levels.length - 1, // Make last level always represent the boss area!
      }))
    };

    onAddCourse(compiledCourse);
    setAlert("Forging Complete! The custom dungeon branches are now active in your Campaign Map.");
  };

  const handleOneClickForgeStory = () => {
    onAddCourse(demoCourse);
    setAlert("Agile & Software Engineering course imported directly! Go conquer the Sprint Vault.");
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6" id="dungeon-forge-tab">
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-xl font-serif italic text-slate-100 flex items-center gap-2 font-black">
            <Hammer size={24} className="text-amber-500" />
            The Curriculum Forge
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Build custom dungeon paths, spawn monsters, and embed questions to easily introduce brand-new learning domains.
          </p>
        </div>
        <button 
          onClick={handleOneClickForgeStory}
          className="mt-4 md:mt-0 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-indigo-50 font-sans font-medium text-xs px-4 py-2.5 rounded-lg border border-indigo-500 transition shadow"
        >
          <Play size={14} />
          Forge Demo Course (Agile SE)
        </button>
      </div>

      {alert && (
        <div className="p-3 bg-indigo-950/40 border border-indigo-800 text-indigo-300 text-xs rounded-lg font-mono flex items-center justify-between">
          <span>{alert}</span>
          <button onClick={() => setAlert("")} className="text-slate-400 hover:text-slate-200">×</button>
        </div>
      )}

      {/* Main Builder Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-1 space-y-6">
          {/* Core meta form */}
          <div className="space-y-4 border border-slate-800/80 p-5 rounded-xl bg-slate-950/40 font-mono text-xs text-slate-400">
            <h3 className="font-bold text-slate-300 text-sm mb-2 flex items-center gap-1.5 uppercase tracking-wider">
              <HelpCircle size={14} />
              Dungeon Meta Setup
            </h3>

            <div>
              <label className="block mb-1 text-[11px] text-slate-300 uppercase">Course Title</label>
              <input 
                type="text" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                placeholder="e.g. Artificial Intelligence"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block mb-1 text-[11px] text-slate-300 uppercase">Category</label>
                <select 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Languages">Languages</option>
                  <option value="Theory">Theory & Algorithms</option>
                  <option value="Systems">Systems & OS</option>
                  <option value="Processes">Processes & SE</option>
                </select>
              </div>
              <div>
                <label className="block mb-1 text-[11px] text-slate-300 uppercase">Difficulty</label>
                <select 
                  value={difficulty} 
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-slate-100 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Hard">Hard</option>
                  <option value="Expert">Expert</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block mb-1 text-[11px] text-slate-300 uppercase">Description Guideline</label>
              <textarea 
                value={description} 
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-indigo-500 leading-relaxed font-sans"
                placeholder="Provide a fantasy-style dungeon introduction..."
              />
            </div>

            <div>
              <label className="block mb-1 text-[11px] text-slate-300 uppercase">Symbol Identifier (Lucide Icon)</label>
              <select 
                value={iconName} 
                onChange={(e) => setIconName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="Database">Database Nodes</option>
                <option value="Hammer">Hammer of Process</option>
                <option value="Brain">Cognitive Brain</option>
                <option value="Shield">Dungeon Shield</option>
                <option value="Terminal">Terminal Coder</option>
                <option value="FolderGit">Git Repository</option>
              </select>
            </div>

            <div className="pt-4 border-t border-slate-800">
              <button 
                onClick={handleForgeCustom}
                className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold font-sans px-4 py-3 rounded-lg transition"
              >
                <Save size={16} />
                Forge Dungeon Branch!
              </button>
            </div>
          </div>

          {/* Custom Forged Dungeons Management lists */}
          <div className="border border-slate-800/80 p-5 rounded-xl bg-slate-950/40 font-mono text-xs text-slate-400 space-y-4" id="manage-custom-courses-container">
            <h3 className="font-bold text-slate-300 text-sm mb-1 flex items-center gap-1.5 uppercase tracking-wider">
              <Hammer size={14} className="text-amber-500" />
              Manage Forged Maps
            </h3>
            <p className="text-[10px] text-slate-500 leading-normal">
              Review and deconstruct curriculum paths created under the Forge directory.
            </p>

            {courses.filter(c => c.id.startsWith("custom-")).length === 0 ? (
              <div className="text-center py-6 text-slate-500 text-[10px] leading-relaxed border border-dashed border-slate-800 rounded-xl px-2">
                No custom forged dungeon branches active. Design a specialty path above or click 'Forge Demo Course' to create one!
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                {courses.filter(c => c.id.startsWith("custom-")).map((course) => (
                  <div 
                    key={course.id}
                    className="p-3 rounded-xl border border-slate-800 bg-slate-900/60 flex items-center justify-between gap-2 duration-150 hover:border-slate-700"
                  >
                    <div className="min-w-0 flex-1">
                      <h4 className="font-sans font-bold text-slate-205 truncate leading-none">
                        {course.title}
                      </h4>
                      <span className="text-[9px] uppercase tracking-wider text-indigo-400 font-bold mt-1.5 block">
                        {course.difficulty} • {course.levels.length} Rooms
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setCourseToDelete(course);
                      }}
                      className="p-2 rounded-lg bg-rose-950/20 hover:bg-rose-900/30 border border-rose-800/40 text-rose-400 transition"
                      title={`Deconstruct ${course.title}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Level corridors compiler */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center bg-slate-950/20 p-3 rounded-xl border border-slate-800/65">
            <span className="text-xs font-mono text-slate-400">Total Level Corridors: <strong className="text-slate-200">{levels.length}</strong> (Last level acts as Boss!)</span>
            <button 
              onClick={addEmptyLevel}
              className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-sans font-medium"
            >
              <Plus size={14} />
              Add Corridor Area
            </button>
          </div>

          <div className="space-y-6 max-h-[500px] overflow-y-auto pr-1 pad-scroll custom-scrollbar">
            {levels.map((lvl, lId) => {
              const matchesLast = lId === levels.length - 1;
              return (
                <div key={lvl.id} className="border border-slate-800 rounded-xl bg-slate-950/60 p-5 space-y-4 relative">
                  
                  {/* Title & metadata bar */}
                  <div className="flex justify-between items-center border-b border-sidebar-border pb-3">
                    <span className="text-xs font-mono text-indigo-400 uppercase tracking-widest font-bold">
                      Corridor #{lId + 1} {matchesLast ? "🔥 [BOSS ENCOUNTER]" : "🌲 [STANDARD ENCOUNTER]"}
                    </span>
                    <button 
                      onClick={() => removeLevel(lId)}
                      className="text-slate-500 hover:text-rose-400 transition"
                      title="Delete Corridor"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
                    <div>
                      <label className="text-slate-400 block mb-0.5">Corridor Title</label>
                      <input 
                        type="text" 
                        value={lvl.title}
                        onChange={(e) => updateLevel(lId, "title", e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-0.5">Roaming Monster Name</label>
                      <input 
                        type="text" 
                        value={lvl.monsterName}
                        onChange={(e) => updateLevel(lId, "monsterName", e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                    <div>
                      <label className="text-slate-400 block mb-0.5">Monster HP</label>
                      <input 
                        type="number" 
                        value={lvl.monsterMaxHp}
                        onChange={(e) => {
                          const val = Math.max(10, parseInt(e.target.value) || 0);
                          updateLevel(lId, "monsterMaxHp", val);
                          updateLevel(lId, "monsterHp", val);
                        }}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-0.5">Gold Reward</label>
                      <input 
                        type="number" 
                        value={lvl.rewardGold}
                        onChange={(e) => updateLevel(lId, "rewardGold", Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-0.5">XP Reward</label>
                      <input 
                        type="number" 
                        value={lvl.rewardXp}
                        onChange={(e) => updateLevel(lId, "rewardXp", Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Level Questions block */}
                  <div className="space-y-3 pt-3 border-t border-slate-800/60">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-mono font-bold text-slate-300">Monstrous Challenges ({lvl.questions.length})</h4>
                      <button 
                        onClick={() => addQuestionToLevel(lId)}
                        className="text-[11px] font-sans text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                      >
                        <Plus size={12} /> Add Battle Question
                      </button>
                    </div>

                    <div className="space-y-3">
                      {lvl.questions.map((q, qId) => (
                        <div key={q.id || qId} className="p-3 bg-slate-900/60 rounded border border-slate-800/80 text-xs font-mono space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-indigo-400 font-bold">Challenge {qId + 1}</span>
                            <button 
                              onClick={() => removeQuestionFromLevel(lId, qId)}
                              className="text-slate-500 hover:text-rose-400"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>

                          <div>
                            <label className="text-slate-500 text-[10px] block mb-0.5">Question Text</label>
                            <input 
                              type="text"
                              value={q.text}
                              onChange={(e) => updateQuestion(lId, qId, "text", e.target.value)}
                              className="w-full bg-slate-900 border border-slate-850 px-2 py-1 text-slate-200"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2 mt-2">
                            {q.options.map((opt, optId) => (
                              <div key={optId}>
                                <label className="text-[9px] text-slate-500 block">Option {optId + 1} {optId === q.correctIndex ? "✅ CORRECT" : ""}</label>
                                <input 
                                  type="text"
                                  value={opt}
                                  onChange={(e) => updateQuestionOption(lId, qId, optId, e.target.value)}
                                  className={`w-full bg-slate-900 border text-[11px] rounded px-2 py-0.5 text-slate-200 ${
                                    optId === q.correctIndex ? "border-emerald-500 focus:border-emerald-400" : "border-slate-80% focus:border-indigo-4 *0"
                                  }`}
                                />
                              </div>
                            ))}
                          </div>

                          <div className="grid grid-cols-3 gap-2 mt-2">
                            <div>
                              <label className="text-[9px] text-slate-500 block">Correct Index (0-3)</label>
                              <input 
                                type="number"
                                min={0}
                                max={3}
                                value={q.correctIndex}
                                onChange={(e) => updateQuestion(lId, qId, "correctIndex", Math.min(3, Math.max(0, parseInt(e.target.value) || 0)))}
                                className="w-full bg-slate-900 border border-slate-800 text-[11px] rounded px-2 py-0.5 text-slate-250"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] text-slate-500 block">Points Given</label>
                              <input 
                                type="number"
                                value={q.points}
                                onChange={(e) => updateQuestion(lId, qId, "points", Math.max(1, parseInt(e.target.value) || 0))}
                                className="w-full bg-slate-900 border border-slate-800 text-[11px] rounded px-2 py-0.5 text-slate-250"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] text-slate-500 block">Damage to Enemy</label>
                              <input 
                                type="number"
                                value={q.damage}
                                onChange={(e) => updateQuestion(lId, qId, "damage", Math.max(1, parseInt(e.target.value) || 0))}
                                className="w-full bg-slate-950 border border-slate-800 text-[11px] rounded px-2 py-0.5 text-slate-251"
                              />
                            </div>
                          </div>

                          <div className="mt-2">
                            <label className="text-[9px] text-slate-500 block">Academic Explanation</label>
                            <input 
                              type="text"
                              value={q.explanation}
                              onChange={(e) => updateQuestion(lId, qId, "explanation", e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-400 text-[11px]"
                              placeholder="Why is this answer correct? Provide feedback..."
                            />
                          </div>

                        </div>
                      ))}
                    </div>

                  </div>

                </div>
              );
            })}
          </div>

        </div>

      </div>

      {/* Course Creator Sandbox-Compatible deletion modal overlay */}
      {courseToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl relative overflow-hidden text-center animate-in fade-in zoom-in duration-200">
            <div className="absolute top-0 left-0 w-full h-1 bg-rose-500" />
            <div className="mx-auto w-12 h-12 bg-rose-950/40 border border-rose-800/60 rounded-full flex items-center justify-center text-rose-400 mb-2">
              <Trash2 size={20} />
            </div>
            <h4 className="font-serif italic text-slate-100 text-base font-bold uppercase tracking-wide">
              Deconstruct {courseToDelete.title}?
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Are you sure you want to permanently delete <strong className="text-slate-200">"{courseToDelete.title}"</strong>? This custom map directory and all corridors inside will be disassembled.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setCourseToDelete(null)}
                className="flex-1 px-4 py-2 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition cursor-pointer"
              >
                Keep Map
              </button>
              <button
                onClick={() => {
                  if (onDeleteCourse) {
                    onDeleteCourse(courseToDelete.id);
                  }
                  setAlert(`Course '${courseToDelete.title}' has been disassembled.`);
                  setCourseToDelete(null);
                }}
                className="flex-1 px-4 py-2 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-500 text-white transition active:translate-y-0.5 cursor-pointer font-bold"
              >
                Deconstruct
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
