import { useState, useEffect, useRef } from 'react';
import '@fontsource-variable/fredoka';
import './App.css';

const examples = [
  ["print(\"Level up!\")","std::cout << \"Level up!\";","Level up!"],
  ["stars = 3\nprint(stars)","int stars = 3;\nstd::cout << stars;","3"],
  ["a, b = 1, 2\na, b = b, a\nprint(a)","int a = 1, b = 2;\nint temp = a;\na = b;\nb = temp;\nstd::cout << a;","2"],
  ["if 5 > 3:\n    print(\"Win!\")","if (5 > 3) {\n    std::cout << \"Win!\";\n}","Win!"],
  ["for i in range(3):\n    print(i)","for (int i = 0; i < 3; i++) {\n    std::cout << i << \"\\n\";\n}","0\n1\n2"],
  ["loot = [2, 5, 8]\nprint(loot[0])","int loot[] = {2, 5, 8};\nstd::cout << loot[0];","2"],
  ["coins = [2, 3]\nprint(sum(coins))","int coins[] = {2, 3};\nstd::cout << coins[0] + coins[1];","5"],
  ["print(\"Star\" + \"ship\")","std::string name = \"Star\";\nstd::cout << name + \"ship\";","Starship"],
  ["if 3 > 1 and 4 > 2:\n    print(\"Go!\")","if (3 > 1 && 4 > 2) {\n    std::cout << \"Go!\";\n}","Go!"],
  ["def boost(n):\n    return n * 2\nprint(boost(5))","#include <iostream>\nint boost(int n) {\n    return n * 2;\n}\nint main() {\n    std::cout << boost(5);\n}","10"]
];

function Example({ level, language }) {
  const [revealed, reveal] = useState(false);
  const [python, cpp, output] = examples[(level - 1) % examples.length];
  return <div className="example">
    <div><span>{language === 'cpp' ? 'C++ snippet' : 'example.py'}</span>
      <button aria-expanded={revealed} onClick={() => reveal(!revealed)}>
        {revealed ? 'Hide output' : 'Show output'}
      </button>
    </div>
    <pre>{language === 'cpp' ? cpp : python}</pre>
    {revealed && <pre className="output">{output}</pre>}
  </div>;
}

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

function apiFetch(url, options = {}) {
  const token = localStorage.getItem('synapse_token');
  return fetch(url, {
    ...options,
    headers: { ...options.headers, ...(token ? { Authorization: `Bearer ${token}` } : {}) }
  });
}

function saveSession(profile) {
  if (!profile.token) throw new Error('The server did not create a secure session.');
  localStorage.setItem('synapse_userId', profile.id);
  localStorage.setItem('synapse_token', profile.token);
}

const tabs = [['dashboard','Arena'], ['minigames','Mini games'], ['leaderboard','Leaderboard'], ['account','Account']];
const topics = ['Printing text','Variables','Swapping','Conditions','Loops','Indexing','Sums','Strings','Logic','Functions'];
const paths = {
  dashboard: 'M4 5l7 7-7 7M12 19h9',
  minigames: 'M8 6h8q4 0 5 6l1 6q-1 4-6-2H8q-5 6-6 2l1-6q1-6 5-6ZM6 11h4M8 9v4M15 12h.1M18 10h.1',
  leaderboard: 'M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2v2q0 5 5 5M18 5h4v2q0 5-5 5M12 15v6M7 21h10',
  account: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0',
  score: 'M12 2l3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1Z',
  fire: 'M12 2q1 6-5 10l-1-4C-5 28 30 26 18 7l-2 4q0-6-4-9Z',
  book: 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  bars: 'M4 20v-6M12 20V9M20 20V3',
  check: 'M20 12v8H4V4h12M8 11l4 4L22 4'
};
function Icon({name}) {
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name === 'bars' ? 4 : 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

function App() {
  // Navigation & Screen States
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'minigames' | 'leaderboard' | 'account'
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingMiniGame, setPlayingMiniGame] = useState(null); // Active mini-game object
  
  // User & Challenge Data
  const [user, setUser] = useState(null);
  const [startupError, setStartupError] = useState('');
  const [challenge, setChallenge] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [miniGamesList, setMiniGamesList] = useState([]);
  
  // Arena State
  const [timer, setTimer] = useState(600); // 10 minutes
  const [parsonsLines, setParsonsLines] = useState([]);
  const [selectedBugIndex, setSelectedBugIndex] = useState(null);
  const [selectedChoiceIndex, setSelectedChoiceIndex] = useState(null);
  const [miniCode, setMiniCode] = useState('');
  const [miniOutput, setMiniOutput] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [explanationText, setExplanationText] = useState('');
  
  // Modal / Score summary
  const [showModal, setShowModal] = useState(false);
  const [scoreBreakdown, setScoreBreakdown] = useState({ base: 0, timeBonus: 0, streakBonus: 0, total: 0 });
  
  // Credentials / Auth form state
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [forgotSyncCode, setForgotSyncCode] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  
  // Device Sync input state
  const [syncCodeInput, setSyncCodeInput] = useState('');
  const [syncStatus, setSyncStatus] = useState({ type: '', message: '' });
  
  const timerRef = useRef(null);

  // Initialize: Load User or Register
  useEffect(() => {
    const fetchUser = async (id) => {
      try {
        const res = await apiFetch(`${API_BASE}/user/${id}`);
        if (!res.ok) {
          if (res.status === 401 || res.status === 404) {
            localStorage.setItem('synapse_legacy_userId', id);
            localStorage.removeItem('synapse_token');
            setAuthSuccess('Session expired. Sign in or link your previous guest profile with its sync code.');
            registerNewUser();
            return;
          }
          throw new Error('Could not load your profile');
        }
        const data = await res.json();
        setUser(data);
        fetchChallenge(data.id);
      } catch (err) {
        setStartupError('Could not reach your profile. Check the connection and retry.');
      }
    };

    const registerNewUser = async () => {
      try {
        const res = await apiFetch(`${API_BASE}/user/register`, { method: 'POST' });
        const data = await res.json();
        saveSession(data);
        setUser(data);
        fetchChallenge(data.id);
      } catch (err) {
        console.error("Failed to register user:", err);
        setStartupError('Could not create a secure session. Check the connection and retry.');
      }
    };

    const savedId = localStorage.getItem('synapse_userId');
    if (savedId && localStorage.getItem('synapse_token')) {
      fetchUser(savedId);
    } else {
      if (savedId) {
        localStorage.setItem('synapse_legacy_userId', savedId);
        setAuthSuccess('Security update: sign in to your account, or link your previous guest profile with its sync code.');
      }
      registerNewUser();
    }
  }, []);

  // Fetch Leaderboard
  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchChallenge = async (userId, lang) => {
    try {
      const activeLanguage = lang || user?.preferredLanguage;
      const params = new URLSearchParams();
      if (userId) params.set('userId', userId);
      if (activeLanguage) params.set('language', activeLanguage);
      const url = `${API_BASE}/challenges/daily?${params.toString()}`;
      const res = await apiFetch(url);
      const data = await res.json();
      setChallenge(data);
    } catch (err) {
      setStartupError('Could not load the challenge. Check your connection and try again.');
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const res = await apiFetch(`${API_BASE}/leaderboard`);
      const data = await res.json();
      setLeaderboard(data);
    } catch (err) {
      console.error("Failed to load leaderboard:", err);
    }
  };

  // Timer logic when playing
  useEffect(() => {
    if (isPlaying && timer > 0 && !hasSubmitted) {
      timerRef.current = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleTimeout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, timer, hasSubmitted]);

  // Shuffle Helper
  const shuffleArray = (array) => {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const fetchMiniGames = async (userId, lang) => {
    try {
      const activeLang = lang || (user ? user.preferredLanguage : 'python');
      const url = userId ? `${API_BASE}/minigames?userId=${userId}&language=${activeLang}` : `${API_BASE}/minigames?language=${activeLang}`;
      const res = await apiFetch(url);
      const data = await res.json();
      setMiniGamesList(data.games || []);
    } catch (err) {
      console.error("Failed to load mini-games:", err);
    }
  };

  // Start a Mini-Game
  const startMiniGame = (mg) => {
    setPlayingMiniGame(mg);
    setTimer(180); // 3 minutes for quick mini-game
    setHasSubmitted(false);
    setIsSuccess(false);
    setExplanationText('');
    setSelectedChoiceIndex(null);
    setSelectedBugIndex(null);
    setMiniCode('');
    setMiniOutput('');
    setIsPlaying(true);
  };

  // Submit Mini-Game Solution
  const submitMiniGameSolution = async () => {
    if (hasSubmitted || !playingMiniGame) return;

    if (!miniCode.trim()) {
      setExplanationText('Write the missing code before submitting.');
      return;
    }

    try {
      const res = await apiFetch(`${API_BASE}/minigames/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameId: playingMiniGame.id,
          submission: miniCode,
          userId: user.id,
          language: user.preferredLanguage || 'python'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Mini-game verification failed');
      setHasSubmitted(true);
      setExplanationText(data.explanation || '');

      if (data.success) {
        setIsSuccess(true);
        setMiniOutput(data.output || '');
        // Refresh user profile and mini-games list
        const refreshed = await apiFetch(`${API_BASE}/user/${user.id}`).then(r => r.json());
        setUser(refreshed);
        fetchMiniGames(user.id, user.preferredLanguage);
        setScoreBreakdown({
          base: data.awardedPoints || 0,
          timeBonus: 0,
          streakBonus: 0,
          total: data.awardedPoints || 0
        });
        setShowModal(true);
      } else {
        setIsSuccess(false);
        setHasSubmitted(false);
      }
    } catch (err) {
      console.error("Mini-game verification error:", err);
      setExplanationText(err.message || 'Could not check your code. Try again.');
    }
  };

  // Start daily challenge
  const startChallenge = () => {
    if (!challenge) return;
    setPlayingMiniGame(null);
    
    // Check if already completed today's progress level
    const lang = user.preferredLanguage || 'python';
    const langCompleted = Array.isArray(user.completedChallenges) 
      ? user.completedChallenges 
      : (user.completedChallenges?.[lang] || []);
    if (langCompleted.includes(challenge.id)) {
      alert("You have already completed this curriculum level!");
      return;
    }

    setTimer(600); // 10 minutes
    setHasSubmitted(false);
    setIsSuccess(false);
    setExplanationText('');
    setSelectedChoiceIndex(null);
    setSelectedBugIndex(null);
    
    if (challenge.type === 'parsons') {
      setParsonsLines(shuffleArray(challenge.lines.map((line, idx) => ({ id: idx, content: line }))));
    }
    
    setIsPlaying(true);
  };

  const handleTimeout = () => {
    alert("Time's up!");
    setIsPlaying(false);
  };

  // Drag-and-drop for Parsons Puzzles
  const handleDragStart = (e, index) => {
    e.dataTransfer.setData('text/plain', index);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetIndex) => {
    e.preventDefault();
    const sourceIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
    moveLine(sourceIndex, targetIndex);
  };

  const moveLine = (sourceIndex, targetIndex) => {
    if (!Number.isInteger(sourceIndex) || sourceIndex < 0 || sourceIndex >= parsonsLines.length || sourceIndex === targetIndex) return;

    const updated = [...parsonsLines];
    const [moved] = updated.splice(sourceIndex, 1);
    updated.splice(targetIndex, 0, moved);
    setParsonsLines(updated);
  };

  // Submit Challenge Solution
  const submitSolution = async () => {
    if (hasSubmitted) return;
    setHasSubmitted(true);
    try {

    let submissionSuccess = false;
    let explanation = '';

    if (challenge.type === 'parsons') {
      const submissionLines = parsonsLines.map(line => line.content);
      const res = await apiFetch(`${API_BASE}/challenges/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeId: challenge.id,
          submission: submissionLines
        })
      });
      const data = await res.json();
      submissionSuccess = data.success;
    } else if (challenge.type === 'bug_hunt') {
      if (selectedBugIndex === null) {
        alert("Please select the line containing the bug first.");
        setHasSubmitted(false);
        return;
      }
      const res = await apiFetch(`${API_BASE}/challenges/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeId: challenge.id,
          submission: selectedBugIndex
        })
      });
      const data = await res.json();
      submissionSuccess = data.success;
      explanation = data.explanation;
      setExplanationText(explanation);
    } else if (challenge.type === 'multiple_choice') {
      if (selectedChoiceIndex === null) {
        alert("Please select an option first.");
        setHasSubmitted(false);
        return;
      }
      const res = await apiFetch(`${API_BASE}/challenges/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeId: challenge.id,
          submission: selectedChoiceIndex
        })
      });
      const data = await res.json();
      submissionSuccess = data.success;
      explanation = data.explanation;
      setExplanationText(explanation);
    }

    if (submissionSuccess) {
      const basePoints = 100;
      const timeBonus = Math.floor(timer / 6); // Up to 100 extra points
      
      const streakMultiplier = Math.min(1.5, 1 + (user.streak * 0.05));
      const subtotal = basePoints + timeBonus;
      const totalScoreGained = Math.round(subtotal * streakMultiplier);

      const newScore = user.score + totalScoreGained;
      const todayStr = new Date().toISOString().split('T')[0];
      const gapDays = daysBetween(user.lastCompletedDate, todayStr);
      let recoveryLevelPasses = user.recoveryLevelPasses || 0;
      let newStreak = user.streak || 0;
      if (!user.lastCompletedDate || gapDays >= 3) {
        newStreak = 1;
        recoveryLevelPasses = 0;
      } else if (gapDays === 2) {
        recoveryLevelPasses = 1;
      } else if (recoveryLevelPasses > 0) {
        recoveryLevelPasses += 1;
        if (recoveryLevelPasses >= 2) {
          newStreak += 1;
          recoveryLevelPasses = 0;
        }
      } else if (gapDays === 1) {
        newStreak += 1;
      }

      const lang = user.preferredLanguage || 'python';
      const existingLangCompleted = Array.isArray(user.completedChallenges)
        ? (lang === 'python' ? user.completedChallenges : [])
        : (user.completedChallenges?.[lang] || []);
      const updatedLangCompleted = Array.from(new Set([...existingLangCompleted, challenge.id])).sort();
      
      const currentCompletedMap = Array.isArray(user.completedChallenges)
        ? { python: user.completedChallenges, cpp: [] }
        : { ...(user.completedChallenges || { python: [], cpp: [] }) };

      const progressUpdate = {
        score: newScore,
        streak: newStreak,
        recoveryLevelPasses,
        lastCompletedDate: todayStr,
        completedChallenges: {
          ...currentCompletedMap,
          [lang]: updatedLangCompleted
        },
        completionHistory: {
          ...user.completionHistory,
          [challenge.id]: {
            scoreEarned: totalScoreGained,
            timeSpentSeconds: 600 - timer,
            completedAt: new Date().toISOString()
          }
        }
      };

      // Push progress to server
      const resUpdate = await apiFetch(`${API_BASE}/user/${user.id}/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(progressUpdate)
      });
      const updatedUser = await resUpdate.json();
      if (!resUpdate.ok) throw new Error(updatedUser.error || 'Could not save your progress.');
      const savedCompletions = Array.isArray(updatedUser.completedChallenges)
        ? updatedUser.completedChallenges
        : updatedUser.completedChallenges?.[lang];
      if (!Array.isArray(savedCompletions) || !savedCompletions.includes(challenge.id)) {
        throw new Error('The server did not save this level. Your score was not awarded. Please try again after the backend is updated.');
      }
      setUser(updatedUser);
      setIsSuccess(true);

      setScoreBreakdown({
        base: basePoints,
        timeBonus,
        streakBonus: Math.round(subtotal * (streakMultiplier - 1)),
        total: totalScoreGained
      });
      
      setShowModal(true);
    } else {
      setIsSuccess(false);
      alert("Incorrect solution. Keep debugging!");
      setHasSubmitted(false);
    }
    } catch (err) {
      setIsSuccess(false);
      setHasSubmitted(false);
      alert(err.message || 'Could not save your progress. Please try again.');
    }
  };

  const daysBetween = (from, to) => from
    ? Math.floor((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000)
    : null;

  // Auth: User Account Register
  const handleAuthRegister = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    if (!usernameInput || !passwordInput) return;

    try {
      const res = await apiFetch(`${API_BASE}/user/register-account`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id, // securing current progress!
          username: usernameInput,
          password: passwordInput
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create account');
      
      saveSession(data);
      setUser(data);
      setAuthSuccess(`Account created! Welome, ${data.username}`);
      setUsernameInput('');
      setPasswordInput('');
      fetchChallenge(data.id, data.preferredLanguage);
      fetchLeaderboard();
    } catch (err) {
      setAuthError(err.message);
    }
  };

  // Auth: User Account Login
  const handleAuthLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    if (!usernameInput || !passwordInput) return;

    try {
      const res = await apiFetch(`${API_BASE}/user/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: usernameInput,
          password: passwordInput
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      
      saveSession(data);
      localStorage.removeItem('synapse_legacy_userId');
      setUser(data);
      setAuthSuccess(`Logged in as ${data.username}`);
      setUsernameInput('');
      setPasswordInput('');
      fetchChallenge(data.id, data.preferredLanguage);
      fetchLeaderboard();
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    try {
      const res = await apiFetch(`${API_BASE}/user/forgot-password`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: usernameInput, syncCode: forgotSyncCode, newPassword: newPasswordInput, legacyUserId: localStorage.getItem('synapse_legacy_userId') })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Password reset failed');
      setAuthMode('login');
      setAuthSuccess('Password reset. Sign in with your new password.');
      setPasswordInput('');
      setNewPasswordInput('');
      setForgotSyncCode('');
    } catch (err) { setAuthError(err.message); }
  };

  // Logout handler
  const handleLogout = async () => {
    localStorage.removeItem('synapse_userId');
    localStorage.removeItem('synapse_token');
    localStorage.removeItem('synapse_legacy_userId');
    // Register fresh guest profile
    try {
      const res = await apiFetch(`${API_BASE}/user/register`, { method: 'POST' });
      const data = await res.json();
      saveSession(data);
      setUser(data);
      fetchChallenge(data.id, data.preferredLanguage);
      setAuthSuccess('Logged out successfully.');
    } catch (err) {
      console.error("Logout register error:", err);
    }
  };

  // Update preferred learning language selection
  const updateLanguage = async (lang) => {
    if (!user) return;
    try {
      const res = await apiFetch(`${API_BASE}/user/${user.id}/language`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: lang })
      });
      const data = await res.json();
      setUser(data);
      fetchChallenge(data.id, data.preferredLanguage);
    } catch (err) {
      console.error("Failed to update language:", err);
    }
  };

  // Legacy Device Link Sync Handler
  const handleLinkProfile = async (e) => {
    e.preventDefault();
    if (!syncCodeInput.trim()) return;
    
    setSyncStatus({ type: 'loading', message: 'Linking profiles...' });
    
    try {
      const res = await apiFetch(`${API_BASE}/user/${user.id}/sync/link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ syncCode: syncCodeInput.trim(), legacyUserId: localStorage.getItem('synapse_legacy_userId') })
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to link profile');
      }

      const mergedUser = await res.json();
      saveSession(mergedUser);
      localStorage.removeItem('synapse_legacy_userId');
      setUser(mergedUser);
      setSyncStatus({ type: 'success', message: `Profiles synced successfully! Connected as ${mergedUser.nickname}` });
      setSyncCodeInput('');
      fetchChallenge(mergedUser.id);
      fetchLeaderboard();
    } catch (err) {
      setSyncStatus({ type: 'error', message: err.message });
    }
  };

  const formatTime = (sec) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const renderCalendar = () => {
    if (!user) return <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: 'var(--text-primary)', background: 'var(--bg-darker)', textAlign: 'center', padding: 24 }}><div><p>{startupError || 'Connecting to Synapse...'}</p><button className="btn-neon btn-cyan" onClick={() => window.location.reload()}>RETRY</button></div></div>;
    
    const dates = [];
    const today = new Date();
    
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }

    // A challenge is considered completed on a date if completionHistory records exist for it.
    // To map completions correctly, we check if the completionHistory has entries.
    const completedDatesSet = new Set();
    Object.values(user.completionHistory).forEach(history => {
      if (history.completedAt) {
        completedDatesSet.add(history.completedAt.split('T')[0]);
      }
    });

    return (
      <div className="calendar-grid">
        {dates.map((dateStr) => {
          const completed = completedDatesSet.has(dateStr);
          const isToday = dateStr === new Date().toISOString().split('T')[0];
          const displayDay = new Date(dateStr).getDate();
          
          return (
            <div 
              key={dateStr} 
              className={`calendar-cell ${completed ? 'completed' : ''} ${isToday ? 'today' : ''}`}
            >
              {displayDay}
              <span className="calendar-cell-tooltip">
                {dateStr} {completed ? '✓ Completed' : 'Unfinished'}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  if (!user || !challenge) {
    if (startupError) return (
      <main className="app-container" style={{ justifyContent: 'center', alignItems: 'center', gap: 16 }}>
        <p role="alert">{startupError}</p>
        <button className="btn-neon btn-cyan" onClick={() => window.location.reload()}>Retry</button>
      </main>
    );
    return (
      <div style={{ display: 'flex', flexGrow: 1, alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: '16px' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid rgba(6,182,212,0.2)', borderTopColor: '#06b6d4', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ color: 'var(--neon-cyan)', fontFamily: 'var(--font-mono)', fontSize: '14px' }}>Loading your arena…</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const activeLang = user.preferredLanguage || 'python';
  const activeCompletedList = Array.isArray(user.completedChallenges)
    ? (activeLang === 'python' ? user.completedChallenges : [])
    : (user.completedChallenges?.[activeLang] || []);
  const currentLevelIndex = Math.min(200, activeCompletedList.length + 1);
  const isCurriculumCompleted = activeCompletedList.includes(challenge.id);
  const daysSinceCompletion = daysBetween(user.lastCompletedDate, new Date().toISOString().slice(0, 10));
  const streakExpired = daysSinceCompletion !== null && daysSinceCompletion >= 3;
  const streakRecovering = !streakExpired && ((user.recoveryLevelPasses || 0) > 0 || daysSinceCompletion === 2);
  const visibleStreak = streakExpired ? 0 : user.streak;

  return (
    <>
      <header className="app-header">
        <div className="app-container header-content">
          <h1 className="brand"><span>&lt;/&gt;</span> Synapse</h1>
          {!isPlaying && <nav className="nav-tabs" aria-label="Main">
            {tabs.map(([id, label]) => (
              <button key={id} aria-current={activeTab === id ? 'page' : undefined}
                onClick={() => {
                  setActiveTab(id);
                  if (id === 'minigames') fetchMiniGames(user.id, activeLang);
                  if (id === 'leaderboard') fetchLeaderboard();
                }}>
                <Icon name={id} />{label}
              </button>
            ))}
          </nav>}
          <div className="hud">
            <span><Icon name="score" /><small>Score</small>{user.score.toLocaleString()}</span>
            <span className={streakRecovering || streakExpired ? 'inactive' : ''}><Icon name="fire" /><small>Streak</small>{visibleStreak} {visibleStreak === 1 ? 'day' : 'days'}</span>
          </div>
        </div>
      </header>
      <main className="app-container">
        {!isPlaying ? (
          <>
            {activeTab === 'dashboard' && (
              <div className="home">
                <div className="heading-row">
                  <div>
                    <h2>Coding <em>Quest</em></h2>
                  </div>
                  <div className="language-selector-container">
                    {['python', 'cpp'].map(lang => (
                      <button key={lang} className={activeLang === lang ? 'lang-btn active' : 'lang-btn'}
                        aria-pressed={activeLang === lang} onClick={() => updateLanguage(lang)}>
                        {lang === 'python' ? 'Python' : 'C++'}
                      </button>
                    ))}
                  </div>
                </div>
                <section className="expedition">
                  <div className="brief">
                    <span className="level">Level {String(currentLevelIndex).padStart(2, '0')}</span>
                    <h2>{challenge.title.replace(/ \(Level \d+\)$/, '')}</h2>
                    <p>{challenge.description.split('\n\n')[0]}</p>
                    {isCurriculumCompleted ? <strong>✓ Level complete</strong> :
                      <button className="btn-neon btn-purple" onClick={startChallenge}><span>▶</span> Play level</button>}
                  </div>
                </section>
                <div className="dashboard-grid">
                  <section className="glass-card guide">
                    <h3><Icon name="book" />Quick guide</h3>
                    <Example key={challenge.id} level={currentLevelIndex} language={activeLang} />
                    <div className="tutorial-text">
                      {challenge.tutorial?.split('\n\n').map((para, i) =>
                        <p key={i}>{para.split(/(`[^`]+`|\*\*.*?\*\*)/g).map((part, j) =>
                          part.startsWith('`') ? <code key={j}>{part.slice(1,-1)}</code> :
                          part.startsWith('**') ? <strong key={j}>{part.slice(2,-2)}</strong> : part
                        )}</p>)}
                    </div>
                  </section>
                  <section className="glass-card progress">
                    <h3><Icon name="bars" />Level path</h3>
                    <p>{activeLang === 'cpp' ? 'C++' : 'Python'} · {activeCompletedList.length} of 200 levels complete</p>
                    <ol className="trail">
                      {Array.from({length: 5}, (_, i) => {
                        const level = Math.floor((currentLevelIndex - 1) / 5) * 5 + i + 1;
                        return <li key={level} className={level <= activeCompletedList.length ? 'done' : level === currentLevelIndex ? 'reached' : ''}>
                          <b>{level <= activeCompletedList.length ? '✓' : level}</b>
                          {topics[(level - 1) % 10]}
                        </li>;
                      })}
                    </ol>
                    <div className="metrics">
                      {[['score','Score',user.score.toLocaleString()], ['fire','Streak',visibleStreak]].map(([icon,label,value]) =>
                        <div key={label} className={icon === 'fire' && (streakRecovering || streakExpired) ? 'inactive' : ''}>
                          <span><Icon name={icon} />{label}</span><strong>{value}</strong>
                        </div>)}
                    </div>
                    {streakRecovering && <p>Complete two levels today to save your streak.</p>}
                  </section>
                </div>
              </div>
            )}

            {/* Mini Games View */}
            {activeTab === 'minigames' && (
              <div style={{ marginBottom: '40px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <h2 className="section-title" style={{ margin: 0 }}>Mini games</h2>
                  <div className="language-selector-container" style={{ width: 'auto', margin: 0 }}>
                    <button 
                      className={`lang-btn ${user.preferredLanguage === 'python' ? 'active' : ''}`}
                      onClick={() => {
                        updateLanguage('python');
                        fetchMiniGames(user.id, 'python');
                      }}
                      style={{ padding: '8px 16px', fontSize: '12px' }}
                    >
                      Python
                    </button>
                    <button 
                      className={`lang-btn ${user.preferredLanguage === 'cpp' ? 'active' : ''}`}
                      onClick={() => {
                        updateLanguage('cpp');
                        fetchMiniGames(user.id, 'cpp');
                      }}
                      style={{ padding: '8px 16px', fontSize: '12px' }}
                    >
                      C++
                    </button>
                  </div>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '20px' }}>
                  Write Python or C++ to complete each mini challenge. The first clear of each game awards +10 PTS; replays are for practice.
                </p>

                {miniGamesList.length === 0 ? (
                  <div className="glass-card" style={{ textAlign: 'center', padding: '48px 24px' }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔒</div>
                    <h3 style={{ fontSize: '20px', color: 'var(--text-primary)', marginBottom: '8px' }}>Mini Games Locked</h3>
                    <p style={{ color: 'var(--text-secondary)', maxWidth: '440px', margin: '0 auto', fontSize: '14px' }}>
                      Complete <strong>Level 1</strong> in {user.preferredLanguage === 'cpp' ? 'C++' : 'Python'} to unlock Christmas Tree Builder. More code-writing games open as you level up.
                    </p>
                  </div>
                ) : (
                  <div className="minigames-grid">
                    {miniGamesList.map((mg) => {
                      const typeLabel = 'CODE WRITING';
                      return (
                        <div key={mg.id} className={`minigame-card ${mg.completed ? 'completed' : ''}`}>
                          <div>
                            <div className="minigame-header">
                              <span className="minigame-type-badge">{typeLabel}</span>
                              <span className={`minigame-status-pill ${mg.completed ? 'cleared' : 'unlocked'}`}>
                                {mg.completed ? '✓ CLEARED' : '⚡ READY'}
                              </span>
                            </div>
                            <h3>{mg.title}</h3>
                            <p>{mg.description}</p>
                          </div>
                          <div className="minigame-card-footer">
                            <span className="minigame-unlock-hint">LEVEL {mg.unlockLevel}+ TOPIC</span>
                            <button
                              className="btn-neon btn-cyan"
                              style={{ padding: '8px 16px', fontSize: '12px' }}
                              onClick={() => startMiniGame(mg)}
                            >
                              {mg.completed ? 'PLAY AGAIN' : 'PLAY NOW'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Leaderboard View */}
            {activeTab === 'leaderboard' && (
              <div className="glass-card" style={{ marginBottom: '40px' }}>
                <h2 className="section-title">Leaderboard</h2>
                <table className="leaderboard-table">
                  <thead>
                    <tr>
                      <th style={{ width: '80px' }}>RANK</th>
                      <th>CODER PROFILE</th>
                      <th>SCORE</th>
                      <th>STREAK</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.length === 0 ? (
                      <tr>
                        <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No node traces yet. Be the first to establish connection!</td>
                      </tr>
                    ) : (
                      leaderboard.map((item, index) => {
                        const isRanked = index < 3;
                        const badgeClass = isRanked ? `rank-${index + 1}` : 'rank-other';
                        const isCurrentUser = item.nickname === user.nickname;
                        
                        return (
                          <tr key={index} className="leaderboard-row" style={isCurrentUser ? { background: 'rgba(6,182,212,0.05)', borderLeft: '3px solid var(--neon-cyan)' } : {}}>
                            <td>
                              <span className={`rank-badge ${badgeClass}`}>
                                {isRanked ? (index === 0 ? '👑' : index + 1) : index + 1}
                              </span>
                            </td>
                            <td className="leaderboard-nickname">
                              {item.nickname} {isCurrentUser && <span style={{ color: 'var(--neon-cyan)', fontSize: '11px' }}>(YOU)</span>}
                            </td>
                            <td style={{ fontWeight: 700, color: 'var(--neon-amber)' }}>{item.score.toLocaleString()}</td>
                            <td>{item.streak} 🔥</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Account / Sync View */}
            {activeTab === 'account' && (
              <div className="sync-layout">
                {/* Account Form */}
                <div className="glass-card sync-card">
                  {user.username ? (
                    <>
                      <h2 className="section-title">Profile</h2>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>USERNAME</div>
                          <div style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--neon-cyan)' }}>{user.username}</div>
                        </div>

                        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>CONNECTION CODE</div>
                          <div style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--neon-purple)', fontFamily: 'var(--font-mono)' }}>{user.syncCode}</div>
                        </div>

                        <button className="btn-neon btn-secondary" onClick={handleLogout} style={{ marginTop: '12px' }}>
                          LOG OUT OF SYNAPSE
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <h2 className="section-title">Save your progress</h2>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                        Playing as <strong>{user.nickname}</strong>. Create an account to save your {user.score} points and level {currentLevelIndex} progress.
                      </p>
                      <form onSubmit={authMode === 'register' ? handleAuthRegister : authMode === 'forgot' ? handleForgotPassword : handleAuthLogin} style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <label style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>USERNAME</label>
                          <input 
                            type="text" 
                            className="sync-input" 
                            style={{ letterSpacing: 'normal', fontSize: '14px', padding: '10px', textAlign: 'left' }}
                            placeholder="Enter username" 
                            value={usernameInput}
                            onChange={(e) => setUsernameInput(e.target.value)}
                          />
                        </div>
                        {authMode !== 'forgot' && <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <label style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>PASSWORD</label>
                          <input 
                            type="password" 
                            className="sync-input" 
                            style={{ letterSpacing: 'normal', fontSize: '14px', padding: '10px', textAlign: 'left' }}
                            placeholder="Enter password" 
                            value={passwordInput}
                            onChange={(e) => setPasswordInput(e.target.value)}
                          />
                        </div>}

                        {authMode === 'forgot' && <>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <label style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>ACCOUNT SYNC CODE</label>
                            <input className="sync-input" placeholder="Account sync code" value={forgotSyncCode} onChange={e => setForgotSyncCode(e.target.value.toUpperCase())} maxLength={32} />
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <label style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>NEW PASSWORD</label>
                            <input type="password" className="sync-input" placeholder="At least 8 characters" value={newPasswordInput} onChange={e => setNewPasswordInput(e.target.value)} />
                          </div>
                        </>}

                        <button type="submit" className="btn-neon btn-purple" style={{ marginTop: '8px' }}>
                          {authMode === 'forgot' ? 'RESET PASSWORD' : authMode === 'register' ? 'CREATE CLOUD ACCOUNT' : 'SIGN IN / SYNC'}
                        </button>

                        <div style={{ textAlign: 'center', marginTop: '8px' }}>
                          <button 
                            type="button" 
                            style={{ background: 'transparent', border: 'none', color: 'var(--neon-cyan)', fontSize: '13px', cursor: 'pointer', fontWeight: 600 }}
                            onClick={() => {
                              setAuthMode(authMode === 'forgot' ? 'login' : authMode === 'login' ? 'register' : 'login');
                              setAuthError('');
                              setAuthSuccess('');
                            }}
                          >
                            {authMode === 'forgot' ? 'Back to Sign In' : authMode === 'register' ? 'Already have an account? Sign In' : 'Need an account? Register Here'}
                          </button>
                        </div>
                      </form>
                      {authMode === 'login' && <button type="button" style={{ background: 'transparent', border: 'none', color: 'var(--neon-cyan)', fontSize: '13px', cursor: 'pointer', marginTop: '8px' }} onClick={() => { setAuthMode('forgot'); setAuthError(''); setAuthSuccess(''); }}>Forgot password?</button>}
                    </>
                  )}

                  {authError && (
                    <div style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', color: 'var(--neon-rose)', borderRadius: '8px', padding: '10px', fontSize: '13px', textAlign: 'center' }}>
                      {authError}
                    </div>
                  )}
                  {authSuccess && (
                    <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', color: 'var(--neon-emerald)', borderRadius: '8px', padding: '10px', fontSize: '13px', textAlign: 'center' }}>
                      {authSuccess}
                    </div>
                  )}
                </div>

                {/* Legacy Device Link Form */}
                <div className="glass-card sync-card">
                  <h2 className="section-title">Link a device</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                    Enter the sync code from your other device to merge progress.
                  </p>
                  <div className="sync-code-display" style={{ padding: '12px' }}>
                    <div>
                      <div className="small-stat-lbl">CONNECTION CODE</div>
                      <div className="sync-code-text" style={{ fontSize: '20px' }}>{user.syncCode}</div>
                    </div>
                    <button 
                      className="btn-neon btn-secondary" 
                      onClick={() => {
                        navigator.clipboard.writeText(user.syncCode);
                        alert("Sync code copied to clipboard!");
                      }}
                    >
                      COPY CODE
                    </button>
                  </div>

                  <form onSubmit={handleLinkProfile} className="sync-input-container">
                    <input 
                      type="text" 
                      className="sync-input" 
                      placeholder="ENTER OTHER DEVICE CODE"
                      value={syncCodeInput}
                      onChange={(e) => setSyncCodeInput(e.target.value.toUpperCase())}
                      maxLength="32"
                      style={{ fontSize: '14px', letterSpacing: '2px', padding: '10px' }}
                    />
                    <button type="submit" className="btn-neon btn-cyan" disabled={syncCodeInput.length < 6}>
                      LINK DEVICE PROGRESS
                    </button>
                  </form>
                  {syncStatus.message && (
                    <div style={{
                      padding: '10px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      background: syncStatus.type === 'success' ? 'rgba(16,185,129,0.1)' : syncStatus.type === 'error' ? 'rgba(244,63,94,0.1)' : 'rgba(255,255,255,0.03)',
                      color: syncStatus.type === 'success' ? 'var(--neon-emerald)' : syncStatus.type === 'error' ? 'var(--neon-rose)' : 'var(--text-secondary)',
                      border: `1px solid ${syncStatus.type === 'success' ? 'rgba(16,185,129,0.3)' : syncStatus.type === 'error' ? 'rgba(244,63,94,0.3)' : 'var(--border-light)'}`
                    }}>
                      {syncStatus.message}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          /* Arena (Play Mode: Daily Challenge OR Mini Game) */
          <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', marginTop: '20px' }}>
            <div className="arena-header">
              <div className="arena-title-area">
                <span className={`challenge-badge badge-${playingMiniGame ? 'parsons' : challenge.type}`}>
                  {playingMiniGame ? 'MINI GAME' : challenge.type === 'parsons' ? 'Reorder' : challenge.type.replace('_', ' ')}
                </span>
                <h2 style={{ fontSize: '22px', margin: 0 }}>
                  {playingMiniGame ? playingMiniGame.title : challenge.title}
                </h2>
              </div>
              <div className={`arena-timer ${timer < 60 ? 'warning' : ''}`}>
                <span>⏱</span>
                <span>{formatTime(timer)}</span>
              </div>
            </div>

            <div className="arena-layout">
              <div className="glass-card problem-details">
                <h3 className="small-stat-lbl">YOUR GOAL</h3>
                <div className="problem-desc-md">
                  {playingMiniGame ? playingMiniGame.description : challenge.description}
                </div>
                
              </div>

              <div className="glass-card workspace-card">
                <div className="workspace-header">
                  <span>YOUR CODE</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    {playingMiniGame ? 'MINI CHALLENGE' : 'DAILY CHALLENGE'}
                  </span>
                </div>

                {/* MINI GAME WORKSPACE */}
                {playingMiniGame ? (
                  <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                    <div className="mini-code-workspace">
                      <p className="mini-code-label">STARTER CODE</p>
                      {playingMiniGame.before && <pre className="code-preview-block"><code>{playingMiniGame.before}</code></pre>}
                      <label className="mini-code-label" htmlFor="mini-code-input">WRITE THE MISSING CODE</label>
                      <textarea
                        id="mini-code-input"
                        className="mini-code-input"
                        value={miniCode}
                        onChange={(event) => setMiniCode(event.target.value)}
                        placeholder={user.preferredLanguage === 'cpp' ? '// Type your C++ line(s) here' : '# Type your Python line(s) here'}
                        spellCheck="false"
                      />
                      {playingMiniGame.after && <pre className="code-preview-block"><code>{playingMiniGame.after}</code></pre>}
                      <p className="mini-code-label">TARGET OUTPUT</p>
                      <pre className="mini-code-output">{playingMiniGame.expectedOutput}</pre>
                      {miniOutput && <p className="mini-code-result">✓ Code accepted. Output matches the target.</p>}
                    </div>

                    <div className="arena-actions" style={{ marginTop: 'auto', paddingTop: '16px' }}>
                      <button className="btn-neon btn-secondary" onClick={() => { setIsPlaying(false); setPlayingMiniGame(null); }}>
                        EXIT MINI GAME
                      </button>
                      <button className="btn-neon btn-purple" onClick={submitMiniGameSolution}>
                        CHECK CODE
                      </button>
                    </div>
                  </div>
                ) : (
                  /* STANDARD DAILY CHALLENGE WORKSPACE */
                  <>
                    {challenge.type === 'parsons' && (
                      <div className="parsons-container">
                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                          Drag the lines or use the arrows to put the code in order.
                        </p>
                        {parsonsLines.map((line, index) => (
                          <div
                            key={line.id}
                            className="parsons-row"
                            draggable
                            onDragStart={(e) => handleDragStart(e, index)}
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, index)}
                          >
                            <span className="drag-handle">☰</span>
                            <div className="parsons-code">{line.content}</div>
                            <div className="move">
                              <button aria-label="Move line up" disabled={!index} onClick={() => moveLine(index, index-1)}>↑</button>
                              <button aria-label="Move line down" disabled={index === parsonsLines.length-1} onClick={() => moveLine(index, index+1)}>↓</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {challenge.type === 'bug_hunt' && (
                      <div className="bughunt-container">
                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px', fontFamily: 'var(--font-sans)' }}>
                          Select the line that contains the syntax or logic bug:
                        </p>
                        {challenge.lines.map((line, index) => (
                          <div
                            key={index}
                            className={`bughunt-line ${selectedBugIndex === index ? 'selected' : ''}`}
                            onClick={() => setSelectedBugIndex(index)}
                          >
                            <div className="line-number">{index + 1}</div>
                            <div className="line-code">{line}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {challenge.type === 'multiple_choice' && (
                      <div className="multiple-choice-container" style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                        {challenge.codeSnippet && (
                          <pre className="code-preview-block">
                            <code>{challenge.codeSnippet}</code>
                          </pre>
                        )}
                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                          Select the correct output value or block answer:
                        </p>
                        <div className="choice-options-grid">
                          {challenge.options.map((opt, index) => {
                            const optionLetter = String.fromCharCode(65 + index);
                            const isSelected = selectedChoiceIndex === index;
                            return (
                              <div 
                                key={index} 
                                className={`choice-option-card ${isSelected ? 'selected' : ''}`}
                                onClick={() => setSelectedChoiceIndex(index)}
                              >
                                <span className="choice-option-badge">{optionLetter}</span>
                                <span>{opt}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="arena-actions">
                      <button className="btn-neon btn-secondary" onClick={() => setIsPlaying(false)}>
                        Exit challenge
                      </button>
                      <button className="btn-neon btn-purple" onClick={submitSolution}>
                        Check answer
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Success Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="glass-card modal-content">
            <span className="success-icon">🏆</span>
            <h2 style={{ fontSize: '28px', color: 'var(--neon-amber)', marginBottom: '8px' }}>CHALLENGE CLEARED!</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
              {playingMiniGame ? 'Your code produced the target result.' : 'Your solution successfully resolved the curriculum challenge.'}
            </p>
            
            {explanationText && (
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '12px', padding: '12px', margin: '16px 0', fontSize: '13px', color: 'var(--text-secondary)', textAlign: 'left', lineHeight: '1.5' }}>
                <strong>DEBRIEFING:</strong> {explanationText}
              </div>
            )}

            <div className="score-details-list">
              <div className="score-detail-row">
                <span style={{ color: 'var(--text-muted)' }}>Base Score:</span>
                <span>+{scoreBreakdown.base} PTS</span>
              </div>
              <div className="score-detail-row">
                <span style={{ color: 'var(--text-muted)' }}>Time Speed Bonus:</span>
                <span>+{scoreBreakdown.timeBonus} PTS</span>
              </div>
              <div className="score-detail-row">
                <span style={{ color: 'var(--text-muted)' }}>Streak Multiplier Bonus:</span>
                <span>+{scoreBreakdown.streakBonus} PTS</span>
              </div>
              <div className="score-detail-row total">
                <span>TOTAL SCORE EARNED:</span>
                <span>+{scoreBreakdown.total} PTS</span>
              </div>
            </div>

            <button 
              className="btn-neon btn-cyan" 
              style={{ width: '100%' }}
              onClick={() => {
                setShowModal(false);
                setIsPlaying(false);
                fetchChallenge(user.id);
                fetchLeaderboard();
              }}
            >
              CONTINUE JOURNEY
            </button>
          </div>
        </div>
      )}

    </>
  );
}

export default App;
