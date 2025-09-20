import React, { createContext, useContext, useState, useEffect } from 'react';
import './App.css';

const ThemeContext = createContext();

export const useTheme = () => {
  return useContext(ThemeContext);
};

export const ThemeProvider = ({ children }) => {
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  
  const toggleTheme = () => {
    setIsDarkTheme(prev => !prev);
    document.body.classList.toggle('dark-theme');
    document.body.classList.toggle('light-theme');
  };
  
  useEffect(() => {
    // Check for saved theme preference or respect OS preference
    const savedTheme = localStorage.getItem('mindscribe-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setIsDarkTheme(true);
      document.body.classList.add('dark-theme');
      document.body.classList.remove('light-theme');
    } else {
      document.body.classList.add('light-theme');
    }
  }, []);
  
  useEffect(() => {
    localStorage.setItem('mindscribe-theme', isDarkTheme ? 'dark' : 'light');
  }, [isDarkTheme]);
  
  const value = {
    isDarkTheme,
    toggleTheme
  };
  
  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};


export const ThemeToggle = () => {
  const { isDarkTheme, toggleTheme } = useTheme();
  
  return (
    <button className="theme-toggle" onClick={toggleTheme}>
      <i className={isDarkTheme ? 'fas fa-sun' : 'fas fa-moon'}></i>
    </button>
  );
};



export const Notification = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    
    return () => clearTimeout(timer);
  }, [onClose]);
  
  return (
    <div className="notification">
      <i className={`fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}`}></i>
      <span>{message}</span>
    </div>
  );
};


export  const Calendar = ({ entries, selectedDate, onDateSelect }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  
  const daysInMonth = (month, year) => {
    return new Date(year, month + 1, 0).getDate();
  };
  
  const getFirstDayOfMonth = (month, year) => {
    return new Date(year, month, 1).getDay();
  };
  
  const hasEntryForDate = (date) => {
    const dateString = date.toISOString().split('T')[0];
    return entries.some(entry => entry.date === dateString);
  };
  
  const changeMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };
  
  const renderCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysCount = daysInMonth(month, year);
    const firstDay = getFirstDayOfMonth(month, year);
    
    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day"></div>);
    }
    
    // Add cells for each day of the month
    for (let day = 1; day <= daysCount; day++) {
      const date = new Date(year, month, day);
      const dateString = date.toISOString().split('T')[0];
      const isSelected = selectedDate === dateString;
      const hasEntry = hasEntryForDate(date);
      
      days.push(
        <div
          key={day}
          className={`calendar-day ${hasEntry ? 'has-entry' : ''} ${isSelected ? 'selected' : ''}`}
          onClick={() => onDateSelect(dateString)}
        >
          {day}
        </div>
      );
    }
    
    return days;
  };
  
  return (
    <div className="calendar-container">
      <div className="calendar-header">
        <button onClick={() => changeMonth(-1)}>
          <i className="fas fa-chevron-left"></i>
        </button>
        <h4>{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h4>
        <button onClick={() => changeMonth(1)}>
          <i className="fas fa-chevron-right"></i>
        </button>
      </div>
      <div className="calendar-grid">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} style={{ textAlign: 'center', fontWeight: 'bold' }}>{day}</div>
        ))}
        {renderCalendarDays()}
      </div>
    </div>
  );
};



export   const DiaryEntry = ({ entry, isActive, onClick }) => {
  const moodIcons = {
    'Sad': '😢',
    'Neutral': '😐',
    'Happy': '😊',
    'Excited': '😍'
  };
  
  return (
    <div className={`entry-item ${isActive ? 'active' : ''}`} onClick={onClick}>
      <h3>{entry.title}</h3>
      <p>{new Date(entry.date).toLocaleDateString()}</p>
      <span className="entry-mood">{moodIcons[entry.mood]}</span>
    </div>
  );
};




export const MoodSelector = ({ selectedMood, onMoodChange }) => {
  const moods = [
    { icon: '😢', label: 'Sad' },
    { icon: '😐', label: 'Neutral' },
    { icon: '😊', label: 'Happy' },
    { icon: '😍', label: 'Excited' }
  ];

  return (
    <div className="mood-selector">
      {moods.map(mood => (
        <button
          key={mood.label}
          className={`mood-btn ${selectedMood === mood.label ? 'active' : ''}`}
          onClick={() => onMoodChange(mood.label)}
          aria-label={mood.label}
        >
          {mood.icon}
        </button>
      ))}
    </div>
  );
};


export const AIPanel = ({ content }) => {
  // Mock AI analysis based on content
  const analyzeSentiment = (text) => {
    if (!text) return { icon: '😐', label: 'Neutral', color: '#666' };
    
    const positiveWords = ['happy', 'joy', 'love', 'excited', 'good', 'great', 'wonderful'];
    const negativeWords = ['sad', 'angry', 'hate', 'bad', 'terrible', 'awful'];
    
    const words = text.toLowerCase().split(/\s+/);
    let positiveCount = 0;
    let negativeCount = 0;
    
    words.forEach(word => {
      if (positiveWords.includes(word)) positiveCount++;
      if (negativeWords.includes(word)) negativeCount++;
    });
    
    if (positiveCount > negativeCount) return { icon: '😊', label: 'Positive', color: '#4caf50' };
    if (negativeCount > positiveCount) return { icon: '😢', label: 'Negative', color: '#f44336' };
    return { icon: '😐', label: 'Neutral', color: '#666' };
  };
  
  const generateTags = (text) => {
    if (!text) return [];
    
    const commonWords = new Set(['the', 'and', 'is', 'in', 'to', 'of', 'for', 'on', 'with', 'at', 'by']);
    const words = text.toLowerCase().split(/\s+/);
    const wordCount = {};
    
    words.forEach(word => {
      if (word.length > 4 && !commonWords.has(word)) {
        wordCount[word] = (wordCount[word] || 0) + 1;
      }
    });
    
    return Object.keys(wordCount)
      .sort((a, b) => wordCount[b] - wordCount[a])
      .slice(0, 5);
  };
  
  const getWritingSuggestions = (text) => {
    if (!text) return "Write more to get suggestions";
    
    if (text.length < 100) {
      return "Consider writing more details about your day";
    }
    
    const sentences = text.split(/[.!?]+/);
    if (sentences.length < 3) {
      return "Try to express your thoughts in complete sentences";
    }
    
    return "Your writing is engaging. Consider adding how events made you feel";
  };
  
  const sentiment = analyzeSentiment(content);
  const tags = generateTags(content);
  const suggestion = getWritingSuggestions(content);
  
  // Daily quote - in a real app, this would come from an API
  const dailyQuotes = [
    {
      text: "The journey of a thousand miles begins with a single step.",
      author: "Lao Tzu"
    },
    {
      text: "Life is what happens when you're busy making other plans.",
      author: "John Lennon"
    },
    {
      text: "The only way to do great work is to love what you do.",
      author: "Steve Jobs"
    }
  ];
  
  const randomQuote = dailyQuotes[Math.floor(Math.random() * dailyQuotes.length)];
  
  return (
    <div className="ai-panel">
      <h2><i className="fas fa-robot"></i> AI Insights</h2>
      
      <div className="quote-container">
        <p>"{randomQuote.text}"</p>
        <p className="quote-author">- {randomQuote.author}</p>
      </div>
      
      <div className="ai-feature">
        <h3>Sentiment Analysis</h3>
        <div className="sentiment-display">
          <span className="sentiment-icon">{sentiment.icon}</span>
          <span>{sentiment.label}</span>
        </div>
      </div>
      
      <div className="ai-feature">
        <h3>Auto Tags</h3>
        <div>
          {tags.length > 0 ? (
            tags.map(tag => <span key={tag} className="tag">{tag}</span>)
          ) : (
            <p>No tags generated yet</p>
          )}
        </div>
      </div>
      
      <div className="ai-feature">
        <h3>Writing Suggestions</h3>
        <p className="suggestion">{suggestion}</p>
      </div>
      
      <button className="ai-button">
        <i className="fas fa-magic"></i> Generate Journal Prompt
      </button>
      
      <div className="stats-container">
        <h3><i className="fas fa-chart-pie"></i> Writing Stats</h3>
        <div className="stat-item">
          <span>Words:</span>
          <span>{content ? content.split(/\s+/).length : 0}</span>
        </div>
        <div className="stat-item">
          <span>Characters:</span>
          <span>{content ? content.length : 0}</span>
        </div>
        <div className="stat-item">
          <span>Sentences:</span>
          <span>{content ? content.split(/[.!?]+/).length - 1 : 0}</span>
        </div>
      </div>
      
      <div className="goal-tracker">
        <h3><i className="fas fa-trophy"></i> Writing Goal</h3>
        <p>You've written 5 days in a row!</p>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: '70%' }}></div>
        </div>
        <p>70% of your weekly goal</p>
      </div>
    </div>
  );
};

export const SummaryPanel = ({ entries, timeframe = 'week' }) => {
  const generateSummary = (entries, timeframe) => {
    const now = new Date();
    let filteredEntries = [];
    
    if (timeframe === 'week') {
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      filteredEntries = entries.filter(entry => {
        const entryDate = new Date(entry.date);
        return entryDate >= oneWeekAgo && entryDate <= now;
      });
    } else if (timeframe === 'month') {
      const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      filteredEntries = entries.filter(entry => {
        const entryDate = new Date(entry.date);
        return entryDate >= oneMonthAgo && entryDate <= now;
      });
    } else { // day
      const today = new Date().toISOString().split('T')[0];
      filteredEntries = entries.filter(entry => entry.date === today);
    }
    
    if (filteredEntries.length === 0) {
      return {
        summary: `No entries found for this ${timeframe}.`,
        moodTrend: 'No data',
        wordCount: 0,
        frequentWords: []
      };
    }
    
    // Generate summary based on content
    const allContent = filteredEntries.map(entry => entry.content).join(' ');
    const wordCount = allContent.split(/\s+/).length;
    
    // Extract key phrases (simple implementation)
    const sentences = allContent.split(/[.!?]+/).filter(s => s.length > 10);
    const keySentences = sentences.slice(0, 3).map(s => s.trim() + '.');
    
    // Calculate mood trend
    const moodCounts = {};
    filteredEntries.forEach(entry => {
      moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
    });
    
    const mostFrequentMood = Object.keys(moodCounts).reduce((a, b) => 
      moodCounts[a] > moodCounts[b] ? a : b, 'Neutral'
    );
    
    // Find frequent words (excluding common words)
    const commonWords = new Set(['the', 'and', 'is', 'in', 'to', 'of', 'for', 'on', 'with', 'at', 'by', 'a', 'an', 'i', 'my', 'me']);
    const words = allContent.toLowerCase().split(/\s+/);
    const wordFreq = {};
    
    words.forEach(word => {
      const cleanWord = word.replace(/[^\w]/g, '');
      if (cleanWord.length > 3 && !commonWords.has(cleanWord)) {
        wordFreq[cleanWord] = (wordFreq[cleanWord] || 0) + 1;
      }
    });
    
    const frequentWords = Object.entries(wordFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([word]) => word);
    
    return {
      summary: keySentences.length > 0 
        ? `This ${timeframe}, you wrote about: ${keySentences.join(' ')}`
        : `You have ${filteredEntries.length} entries from this ${timeframe} but they're quite short.`,
      moodTrend: mostFrequentMood,
      wordCount,
      frequentWords,
      entryCount: filteredEntries.length
    };
  };
  
  const summaryData = generateSummary(entries, timeframe);
  
  const moodIcons = {
    'Sad': '😢',
    'Neutral': '😐',
    'Happy': '😊',
    'Excited': '😍'
  };
  
  return (
    <div className="summary-panel">
      <h2><i className="fas fa-chart-line"></i> {timeframe.charAt(0).toUpperCase() + timeframe.slice(1)}ly Summary</h2>
      
      <div className="summary-stats">
        <div className="stat-card">
          <h3>{summaryData.entryCount}</h3>
          <p>Entries</p>
        </div>
        <div className="stat-card">
          <h3>{summaryData.wordCount}</h3>
          <p>Words</p>
        </div>
        <div className="stat-card">
          <h3>{moodIcons[summaryData.moodTrend]}</h3>
          <p>Prevailing Mood</p>
        </div>
      </div>
      
      <div className="summary-content">
        <h3>Highlights</h3>
        <p>{summaryData.summary}</p>
      </div>
      
      {summaryData.frequentWords.length > 0 && (
        <div className="frequent-words">
          <h3>Frequent Topics</h3>
          <div className="word-cloud">
            {summaryData.frequentWords.map(word => (
              <span key={word} className="word-tag">{word}</span>
            ))}
          </div>
        </div>
      )}
      
      <div className="timeframe-selector">
        <button 
          className={timeframe === 'day' ? 'active' : ''}
          onClick={() => {/* This would update the timeframe prop in a real implementation */}}
        >
          Daily
        </button>
        <button 
          className={timeframe === 'week' ? 'active' : ''}
          onClick={() => {/* This would update the timeframe prop in a real implementation */}}
        >
          Weekly
        </button>
        <button 
          className={timeframe === 'month' ? 'active' : ''}
          onClick={() => {/* This would update the timeframe prop in a real implementation */}}
        >
          Monthly
        </button>
      </div>
    </div>
  );
};

export const LifeSnapshot = ({ entries, selectedMonth }) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState(selectedMonth || new Date().toISOString().slice(0, 7));
  
  // Generate monthly insights
  const generateMonthlyInsights = () => {
    const [year, month] = selectedTimeframe.split('-').map(Number);
    const monthNames = ["January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    
    // Filter entries for the selected month
    const monthlyEntries = entries.filter(entry => {
      const entryDate = new Date(entry.date);
      return entryDate.getFullYear() === year && entryDate.getMonth() + 1 === month;
    });
    
    if (monthlyEntries.length === 0) {
      return {
        month: monthNames[month - 1],
        year: year,
        entries: 0,
        wordCount: 0,
        moodData: {},
        frequentWords: [],
        mostActiveDay: null,
        writingTrend: "No data",
        keyThemes: []
      };
    }
    
    // Calculate total word count
    const wordCount = monthlyEntries.reduce((total, entry) => {
      return total + (entry.content ? entry.content.split(/\s+/).length : 0);
    }, 0);
    
    // Analyze mood patterns
    const moodData = {};
    monthlyEntries.forEach(entry => {
      moodData[entry.mood] = (moodData[entry.mood] || 0) + 1;
    });
    
    // Find most active day
    const dayCounts = {};
    monthlyEntries.forEach(entry => {
      const day = new Date(entry.date).getDate();
      dayCounts[day] = (dayCounts[day] || 0) + 1;
    });
    
    const mostActiveDay = Object.keys(dayCounts).reduce((a, b) => 
      dayCounts[a] > dayCounts[b] ? a : b
    );
    
    // Extract frequent words
    const commonWords = new Set(['the', 'and', 'is', 'in', 'to', 'of', 'for', 'on', 'with', 'at', 'by', 'a', 'an', 'i', 'my', 'me', 'was', 'were', 'this', 'that']);
    const allContent = monthlyEntries.map(entry => entry.content).join(' ').toLowerCase();
    const words = allContent.split(/\s+/);
    const wordFreq = {};
    
    words.forEach(word => {
      const cleanWord = word.replace(/[^\w]/g, '');
      if (cleanWord.length > 3 && !commonWords.has(cleanWord)) {
        wordFreq[cleanWord] = (wordFreq[cleanWord] || 0) + 1;
      }
    });
    
    const frequentWords = Object.entries(wordFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([word]) => word);
    
    // Determine writing trend
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    
    const prevMonthEntries = entries.filter(entry => {
      const entryDate = new Date(entry.date);
      return entryDate.getFullYear() === prevYear && entryDate.getMonth() + 1 === prevMonth;
    });
    
    let writingTrend = "consistent";
    if (prevMonthEntries.length > 0) {
      const change = ((monthlyEntries.length - prevMonthEntries.length) / prevMonthEntries.length) * 100;
      if (change > 20) writingTrend = "increasing";
      else if (change < -20) writingTrend = "decreasing";
    }
    
    // Extract key themes from entry titles and content
    const keyThemes = [];
    const titleWords = {};
    
    monthlyEntries.forEach(entry => {
      if (entry.title) {
        entry.title.toLowerCase().split(/\s+/).forEach(word => {
          const cleanWord = word.replace(/[^\w]/g, '');
          if (cleanWord.length > 4 && !commonWords.has(cleanWord)) {
            titleWords[cleanWord] = (titleWords[cleanWord] || 0) + 1;
          }
        });
      }
    });
    
    const popularTitleWords = Object.entries(titleWords)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([word]) => word);
    
    keyThemes.push(...popularTitleWords, ...frequentWords.slice(0, 3));
    
    // Remove duplicates
    const uniqueThemes = [...new Set(keyThemes)].slice(0, 5);
    
    return {
      month: monthNames[month - 1],
      year: year,
      entries: monthlyEntries.length,
      wordCount: wordCount,
      moodData: moodData,
      frequentWords: frequentWords,
      mostActiveDay: mostActiveDay,
      writingTrend: writingTrend,
      keyThemes: uniqueThemes,
      monthlyEntries: monthlyEntries
    };
  };
  
  const insights = generateMonthlyInsights();
  
  const moodIcons = {
    'Sad': '😢',
    'Neutral': '😐',
    'Happy': '😊',
    'Excited': '😍'
  };
  
  const getMoodPercentage = (mood) => {
    const total = insights.entries;
    if (total === 0) return 0;
    return Math.round((insights.moodData[mood] || 0) / total * 100);
  };
  
  const navigateMonth = (direction) => {
    const [year, month] = selectedTimeframe.split('-').map(Number);
    let newYear = year;
    let newMonth = month + direction;
    
    if (newMonth > 12) {
      newMonth = 1;
      newYear++;
    } else if (newMonth < 1) {
      newMonth = 12;
      newYear--;
    }
    
    setSelectedTimeframe(`${newYear}-${newMonth.toString().padStart(2, '0')}`);
  };
  
  const exportSnapshot = () => {
    const snapshotData = {
      ...insights,
      generatedOn: new Date().toISOString(),
      app: "MindScribe"
    };
    
    const dataStr = JSON.stringify(snapshotData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `mindscribe_snapshot_${selectedTimeframe}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };
  
  return (
    <div className="life-snapshot">
      <div className="snapshot-header">
        <h2><i className="fas fa-camera"></i> Life Snapshot</h2>
        <div className="month-navigation">
          <button onClick={() => navigateMonth(-1)}>
            <i className="fas fa-chevron-left"></i>
          </button>
          <span>{insights.month} {insights.year}</span>
          <button onClick={() => navigateMonth(1)}>
            <i className="fas fa-chevron-right"></i>
          </button>
        </div>
        <button className="export-btn" onClick={exportSnapshot}>
          <i className="fas fa-download"></i> Export
        </button>
      </div>
      
      {insights.entries === 0 ? (
        <div className="no-entries">
          <i className="fas fa-calendar-times"></i>
          <p>No entries found for {insights.month} {insights.year}</p>
        </div>
      ) : (
        <>
          <div className="snapshot-stats">
            <div className="stat-card">
              <h3>{insights.entries}</h3>
              <p>Journal Entries</p>
            </div>
            <div className="stat-card">
              <h3>{insights.wordCount}</h3>
              <p>Words Written</p>
            </div>
            <div className="stat-card">
              <h3>{insights.mostActiveDay}</h3>
              <p>Most Active Day</p>
            </div>
            <div className="stat-card">
              <h3>
                {insights.writingTrend === "increasing" && <i className="fas fa-arrow-up trend-up"></i>}
                {insights.writingTrend === "decreasing" && <i className="fas fa-arrow-down trend-down"></i>}
                {insights.writingTrend === "consistent" && <i className="fas fa-equals trend-consistent"></i>}
              </h3>
              <p>Writing Trend</p>
            </div>
          </div>
          
          <div className="mood-analysis">
            <h3>Mood Overview</h3>
            <div className="mood-bars">
              {Object.keys(moodIcons).map(mood => (
                <div key={mood} className="mood-bar">
                  <span className="mood-label">{moodIcons[mood]} {mood}</span>
                  <div className="bar-container">
                    <div 
                      className="bar-fill" 
                      style={{ width: `${getMoodPercentage(mood)}%` }}
                    ></div>
                  </div>
                  <span className="mood-percentage">{getMoodPercentage(mood)}%</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="key-themes">
            <h3>Key Themes</h3>
            <div className="themes-container">
              {insights.keyThemes.map(theme => (
                <span key={theme} className="theme-tag">{theme}</span>
              ))}
            </div>
          </div>
          
          <div className="frequent-words">
            <h3>Frequently Used Words</h3>
            <div className="word-cloud">
              {insights.frequentWords.map(word => (
                <span 
                  key={word} 
                  className="word-tag"
                  style={{ fontSize: `${Math.max(14, Math.min(24, word.length * 2))}px` }}
                >
                  {word}
                </span>
              ))}
            </div>
          </div>
          
          <div className="entry-highlights">
            <h3>Entry Highlights</h3>
            <div className="highlights-container">
              {insights.monthlyEntries.slice(0, 3).map(entry => (
                <div key={entry.id} className="highlight-card">
                  <div className="highlight-header">
                    <span className="highlight-date">
                      {new Date(entry.date).toLocaleDateString()}
                    </span>
                    <span className="highlight-mood">
                      {moodIcons[entry.mood]}
                    </span>
                  </div>
                  <h4>{entry.title}</h4>
                  <p>{entry.content.length > 120 
                    ? `${entry.content.substring(0, 120)}...` 
                    : entry.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="monthly-reflection">
            <h3>Monthly Reflection Prompt</h3>
            <div className="reflection-prompt">
              <p>
                {insights.writingTrend === "increasing" 
                  ? "Your journaling habit is growing! What has motivated you to write more this month?"
                  : insights.writingTrend === "decreasing"
                  ? "You wrote less this month. Was there anything that made it difficult to find time for reflection?"
                  : "Your journaling habit has been consistent. How has maintaining this practice affected you?"
                }
              </p>
              <p>
                {Object.keys(insights.moodData).length > 0 &&
                  `Your predominant mood was ${Object.keys(insights.moodData).reduce((a, b) => 
                    insights.moodData[a] > insights.moodData[b] ? a : b
                  )}. What contributed to this emotional pattern?`
                }
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// Add this component after the existing components
export const GratitudeAndLearnings = ({ entries, onAddToEntry }) => {
  const [timeframe, setTimeframe] = useState('week');
  const [gratitudeItems, setGratitudeItems] = useState([]);
  const [keyLearnings, setKeyLearnings] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Extract gratitude items from entries
  const extractGratitudeItems = (entriesToAnalyze) => {
    const gratitudePatterns = [
      /grateful for\s+([^.!?]+)/gi,
      /appreciate\s+([^.!?]+)/gi,
      /thankful for\s+([^.!?]+)/gi,
      /loved\s+([^.!?]+)/gi,
      /enjoyed\s+([^.!?]+)/gi,
      /blessed with\s+([^.!?]+)/gi,
      /happy about\s+([^.!?]+)/gi
    ];
    
    const items = new Set();
    
    entriesToAnalyze.forEach(entry => {
      gratitudePatterns.forEach(pattern => {
        let match;
        while ((match = pattern.exec(entry.content)) !== null) {
          if (match[1]) {
            const item = match[1].trim().toLowerCase();
            // Capitalize first letter
            items.add(item.charAt(0).toUpperCase() + item.slice(1));
          }
        }
      });
      
      // Also look for positive sentiment sentences
      const sentences = entry.content.split(/[.!?]+/);
      const positiveWords = ['happy', 'joy', 'love', 'excited', 'good', 'great', 'wonderful', 'beautiful', 'amazing', 'fantastic'];
      
      sentences.forEach(sentence => {
        if (sentence.length > 10 && positiveWords.some(word => 
            sentence.toLowerCase().includes(word))) {
          // Check if it's likely a gratitude statement
          if (!sentence.toLowerCase().includes(' but ') && 
              !sentence.toLowerCase().includes(' however ') &&
              !sentence.toLowerCase().includes(' not ')) {
            items.add(sentence.trim().charAt(0).toUpperCase() + sentence.trim().slice(1));
          }
        }
      });
    });
    
    return Array.from(items).slice(0, 10); // Return top 10 items
  };

  // Extract key learnings from entries
  const extractKeyLearnings = (entriesToAnalyze) => {
    const learningPatterns = [
      /learned that\s+([^.!?]+)/gi,
      /realized that\s+([^.!?]+)/gi,
      /discovered that\s+([^.!?]+)/gi,
      /found out\s+([^.!?]+)/gi,
      /understand now\s+([^.!?]+)/gi,
      /lesson learned\s+([^.!?]+)/gi,
      /takeaway\s+([^.!?]+)/gi,
      /insight\s+([^.!?]+)/gi
    ];
    
    const reflectivePatterns = [
      /should have\s+([^.!?]+)/gi,
      /will next time\s+([^.!?]+)/gi,
      /going to change\s+([^.!?]+)/gi,
      /need to\s+([^.!?]+)/gi,
      /better way to\s+([^.!?]+)/gi
    ];
    
    const learnings = new Set();
    
    entriesToAnalyze.forEach(entry => {
      // Extract direct learnings
      learningPatterns.forEach(pattern => {
        let match;
        while ((match = pattern.exec(entry.content)) !== null) {
          if (match[1]) {
            const learning = match[1].trim().toLowerCase();
            learnings.add(learning.charAt(0).toUpperCase() + learning.slice(1));
          }
        }
      });
      
      // Extract reflective insights
      reflectivePatterns.forEach(pattern => {
        let match;
        while ((match = pattern.exec(entry.content)) !== null) {
          if (match[1]) {
            const insight = match[1].trim().toLowerCase();
            // Convert to positive learning statement
            let learning = "";
            if (pattern.toString().includes('should have')) {
              learning = `I will ${insight} in the future`;
            } else if (pattern.toString().includes('will next time')) {
              learning = `Next time I will ${insight}`;
            } else if (pattern.toString().includes('going to change')) {
              learning = `I'm going to change how I ${insight}`;
            } else if (pattern.toString().includes('need to')) {
              learning = `I need to ${insight}`;
            } else if (pattern.toString().includes('better way to')) {
              learning = `A better way to ${insight}`;
            } else {
              learning = insight;
            }
            learnings.add(learning.charAt(0).toUpperCase() + learning.slice(1));
          }
        }
      });
      
      // Extract insights from challenges or problems mentioned
      const challengeWords = ['problem', 'challenge', 'difficult', 'hard', 'struggle', 'issue'];
      const solutionWords = ['solve', 'fix', 'overcome', 'handle', 'manage', 'address'];
      
      const sentences = entry.content.split(/[.!?]+/);
      sentences.forEach(sentence => {
        if (challengeWords.some(word => sentence.toLowerCase().includes(word)) &&
            solutionWords.some(word => sentence.toLowerCase().includes(word))) {
          learnings.add(sentence.trim().charAt(0).toUpperCase() + sentence.trim().slice(1));
        }
      });
    });
    
    return Array.from(learnings).slice(0, 10); // Return top 10 learnings
  };

  // Generate gratitude and learnings based on selected timeframe
  const generateInsights = () => {
    setIsGenerating(true);
    
    // Filter entries based on timeframe
    let filteredEntries = [];
    const now = new Date();
    
    if (timeframe === 'week') {
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      filteredEntries = entries.filter(entry => new Date(entry.date) >= oneWeekAgo);
    } else if (timeframe === 'month') {
      const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      filteredEntries = entries.filter(entry => new Date(entry.date) >= oneMonthAgo);
    } else { // all time
      filteredEntries = entries;
    }
    
    // Extract insights
    const gratitude = extractGratitudeItems(filteredEntries);
    const learnings = extractKeyLearnings(filteredEntries);
    
    setGratitudeItems(gratitude);
    setKeyLearnings(learnings);
    
    setIsGenerating(false);
  };

  // Add a gratitude item to the current entry
  const addGratitudeToEntry = (item) => {
    onAddToEntry(`I'm grateful for ${item.toLowerCase()}. `);
  };

  // Add a learning to the current entry
  const addLearningToEntry = (learning) => {
    onAddToEntry(`I learned that ${learning.toLowerCase()}. `);
  };

  // Save insights to a special entry
  const saveAsInsightEntry = () => {
    const date = new Date().toISOString().split('T')[0];
    const gratitudeText = gratitudeItems.length > 0 
      ? `Things I'm grateful for:\n${gratitudeItems.map(item => `- ${item}`).join('\n')}\n\n`
      : '';
    
    const learningsText = keyLearnings.length > 0
      ? `Key learnings:\n${keyLearnings.map(learning => `- ${learning}`).join('\n')}`
      : '';
    
    const content = `${gratitudeText}${learningsText}`;
    
    if (content.trim()) {
      const newEntry = {
        id: Date.now(),
        title: `Insights ${timeframe === 'week' ? 'This Week' : timeframe === 'month' ? 'This Month' : 'Overall'}`,
        content: content,
        date: date,
        mood: 'Happy',
        isInsight: true
      };
      
      // This would typically be handled by the parent component
      console.log("New insight entry:", newEntry);
      alert("Insight entry created! In a real app, this would be added to your entries.");
    }
  };

  // Initialize on component mount
  useEffect(() => {
    if (entries.length > 0) {
      generateInsights();
    }
  }, [entries, timeframe]);

  return (
    <div className="gratitude-learnings-panel">
      <div className="insights-header">
        <h2><i className="fas fa-lightbulb"></i> Gratitude & Learnings</h2>
        <div className="timeframe-selector">
          <select 
            value={timeframe} 
            onChange={(e) => setTimeframe(e.target.value)}
            disabled={isGenerating}
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="all">All Time</option>
          </select>
          <button 
            onClick={generateInsights} 
            disabled={isGenerating}
            className="refresh-btn"
          >
            <i className={`fas ${isGenerating ? 'fa-spinner fa-spin' : 'fa-sync-alt'}`}></i>
          </button>
        </div>
      </div>

      {isGenerating ? (
        <div className="generating-message">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Analyzing your entries...</p>
        </div>
      ) : (
        <>
          <div className="gratitude-section">
            <h3>
              <i className="fas fa-heart"></i> Gratitude List 
              <span className="items-count">{gratitudeItems.length} items</span>
            </h3>
            
            {gratitudeItems.length > 0 ? (
              <div className="items-list">
                {gratitudeItems.map((item, index) => (
                  <div key={index} className="insight-item">
                    <span className="item-text">{item}</span>
                    <button 
                      onClick={() => addGratitudeToEntry(item)}
                      className="add-to-entry-btn"
                      title="Add to current entry"
                    >
                      <i className="fas fa-plus"></i>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-items">No gratitude items found in your entries. Try writing about things you appreciate!</p>
            )}
          </div>

          <div className="learnings-section">
            <h3>
              <i className="fas fa-graduation-cap"></i> Key Learnings
              <span className="items-count">{keyLearnings.length} items</span>
            </h3>
            
            {keyLearnings.length > 0 ? (
              <div className="items-list">
                {keyLearnings.map((learning, index) => (
                  <div key={index} className="insight-item">
                    <span className="item-text">{learning}</span>
                    <button 
                      onClick={() => addLearningToEntry(learning)}
                      className="add-to-entry-btn"
                      title="Add to current entry"
                    >
                      <i className="fas fa-plus"></i>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-items">No key learnings found. Try reflecting on what you've discovered!</p>
            )}
          </div>

          {(gratitudeItems.length > 0 || keyLearnings.length > 0) && (
            <div className="insights-actions">
              <button onClick={saveAsInsightEntry} className="save-insights-btn">
                <i className="fas fa-save"></i> Save as Insight Entry
              </button>
            </div>
          )}

          <div className="tips-section">
            <h4><i className="fas fa-info-circle"></i> Tips for Better Insights</h4>
            <ul>
              <li>Use phrases like "I'm grateful for..." or "I appreciate..."</li>
              <li>Share what you've learned with "I learned that..." or "I realized..."</li>
              <li>Reflect on challenges and how you overcame them</li>
              <li>Mention things that made you happy or brought you joy</li>
            </ul>
          </div>
        </>
      )}
    </div>
  );
};

// Add this component after the existing components
export const AIPromptGenerator = ({ onPromptSelect, mood, lastEntryDate }) => {
  const [currentPrompt, setCurrentPrompt] = useState(null);
  const [promptCategory, setPromptCategory] = useState('general');
  const [isLoading, setIsLoading] = useState(false);

  // Categories of prompts
  const promptCategories = {
    general: "General Reflection",
    gratitude: "Gratitude",
    challenges: "Challenges & Growth",
    future: "Future & Goals",
    relationships: "Relationships",
    creativity: "Creativity & Ideas"
  };

  // Extensive prompt library organized by category
  const promptLibrary = {
    general: [
      "What was the most significant event of your day?",
      "Describe a moment that made you pause and think.",
      "What emotions did you experience today?",
      "How did today differ from what you expected?",
      "What did you discover about yourself today?",
      "If today had a theme, what would it be?",
      "What conversation stood out to you today?",
      "How did you take care of yourself today?",
      "What made you feel alive today?",
      "What would you like to remember about today?"
    ],
    gratitude: [
      "What are three things you're grateful for today?",
      "Who made a positive impact on your day?",
      "What simple pleasure did you enjoy today?",
      "What made you smile or laugh today?",
      "What comfort are you thankful for?",
      "What ability or skill are you grateful to have?",
      "What beautiful thing did you notice today?",
      "What recent accomplishment are you proud of?",
      "What kindness did you witness or receive?",
      "What about your environment are you thankful for?"
    ],
    challenges: [
      "What challenge did you face today?",
      "How did you overcome a difficulty recently?",
      "What did a recent struggle teach you?",
      "What would you do differently if faced with the same challenge?",
      "How have you grown from a recent hardship?",
      "What support helped you through a tough time?",
      "What inner strength did you discover?",
      "What fear did you confront recently?",
      "How did you turn a negative into a positive?",
      "What resilience have you shown lately?"
    ],
    future: [
      "What are you looking forward to?",
      "What goal would you like to accomplish this week?",
      "What dream have you been putting off?",
      "How would you like to grow in the next month?",
      "What habit would you like to develop?",
      "Where would you like to be in five years?",
      "What step can you take tomorrow toward a goal?",
      "What would your ideal day look like?",
      "What would you do if you had no limitations?",
      "How can you prepare for future opportunities?"
    ],
    relationships: [
      "Who has influenced you recently?",
      "What relationship deserves more attention?",
      "How did someone surprise you today?",
      "What conversation would you like to have with someone important?",
      "How have you supported someone recently?",
      "What did you learn from someone today?",
      "How can you strengthen an important relationship?",
      "What quality do you appreciate in your closest friend?",
      "How have your relationships shaped you?",
      "What boundaries do you need to set?"
    ],
    creativity: [
      "What idea has been on your mind?",
      "What creative project would you like to start?",
      "How can you approach a problem differently?",
      "What inspired you recently?",
      "What would you create if you had unlimited resources?",
      "How can you add more creativity to your daily life?",
      "What unanswered question intrigues you?",
      "What passion would you like to explore?",
      "How can you think outside the box about a current situation?",
      "What new skill would you like to learn?"
    ]
  };

  // Mood-specific prompts
  const moodPrompts = {
    Happy: [
      "What contributed to your happiness today?",
      "How can you create more moments like this?",
      "Who shared in your joy today?",
      "What does this happiness teach you about what matters?"
    ],
    Excited: [
      "What are you most excited about?",
      "How can you channel this energy productively?",
      "What possibilities does this excitement open up?",
      "How can you maintain this positive anticipation?"
    ],
    Neutral: [
      "What subtle details did you notice today?",
      "How can you find meaning in ordinary moments?",
      "What small change could improve your day tomorrow?",
      "What routine brings you comfort?"
    ],
    Sad: [
      "What do you need right now to feel better?",
      "Who or what typically comforts you?",
      "What strength have you found in difficult times?",
      "What small thing could lift your spirits?"
    ]
  };

  // Generate a prompt based on category, mood, and timing
  const generatePrompt = (category = null) => {
    setIsLoading(true);
    
    // Simulate AI thinking time
    setTimeout(() => {
      let selectedCategory = category || promptCategory;
      let availablePrompts = [];
      
      // Add mood-specific prompts if available
      if (mood && moodPrompts[mood]) {
        availablePrompts = [...moodPrompts[mood]];
      }
      
      // Add category-specific prompts
      if (promptLibrary[selectedCategory]) {
        availablePrompts = [...availablePrompts, ...promptLibrary[selectedCategory]];
      }
      
      // If no entries in a while, suggest catching up
      const daysSinceLastEntry = lastEntryDate ? 
        Math.floor((new Date() - new Date(lastEntryDate)) / (1000 * 60 * 60 * 24)) : 0;
      
      if (daysSinceLastEntry > 3) {
        availablePrompts.push(
          "It's been a while since your last entry. What's been happening?",
          "What significant events have occurred since you last journaled?",
          "How have you changed since your last entry?"
        );
      }
      
      // Select a random prompt
      if (availablePrompts.length > 0) {
        const randomIndex = Math.floor(Math.random() * availablePrompts.length);
        setCurrentPrompt(availablePrompts[randomIndex]);
      } else {
        setCurrentPrompt("What would you like to write about today?");
      }
      
      setIsLoading(false);
    }, 800); // Simulate AI processing time
  };

  // Initialize with a prompt
  useEffect(() => {
    generatePrompt();
  }, []);

  // Handle prompt selection
  const handleUsePrompt = () => {
    if (currentPrompt && onPromptSelect) {
      onPromptSelect(currentPrompt);
    }
    generatePrompt(); // Generate a new prompt
  };

  return (
    <div className="ai-prompt-generator">
      <div className="prompt-header">
        <h3><i className="fas fa-lightbulb"></i> Writing Prompt</h3>
        <button 
          onClick={() => generatePrompt()} 
          disabled={isLoading}
          className="refresh-prompt-btn"
          title="Get new prompt"
        >
          <i className={`fas ${isLoading ? 'fa-spinner fa-spin' : 'fa-sync-alt'}`}></i>
        </button>
      </div>

      <div className="category-selector">
        <span>Category:</span>
        <select 
          value={promptCategory} 
          onChange={(e) => {
            setPromptCategory(e.target.value);
            generatePrompt(e.target.value);
          }}
          disabled={isLoading}
        >
          {Object.entries(promptCategories).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      <div className="prompt-display">
        {isLoading ? (
          <div className="prompt-loading">
            <i className="fas fa-spinner fa-spin"></i>
            <p>Generating your prompt...</p>
          </div>
        ) : (
          <>
            <div className="prompt-text">
              "{currentPrompt}"
            </div>
            <div className="prompt-actions">
              <button 
                onClick={handleUsePrompt}
                className="use-prompt-btn"
                disabled={!currentPrompt}
              >
                <i className="fas fa-pen"></i> Use This Prompt
              </button>
              <button 
                onClick={() => generatePrompt()}
                className="next-prompt-btn"
                disabled={isLoading}
              >
                <i className="fas fa-forward"></i> Next
              </button>
            </div>
          </>
        )}
      </div>

      <div className="prompt-tips">
        <h4><i className="fas fa-info-circle"></i> Tips for Using Prompts</h4>
        <ul>
          <li>Set a timer for 5-10 minutes and write continuously</li>
          <li>Don't worry about grammar or structure - just write</li>
          <li>Use the prompt as a starting point, then let your thoughts flow</li>
          <li>Try different categories to explore various aspects of your life</li>
        </ul>
      </div>
    </div>
  );
};

// Add this component after the existing components
export const GuidedJournaling = ({ onStartGuidedSession, activeEntry }) => {
  const [selectedTheme, setSelectedTheme] = useState(null);
  const [showThemes, setShowThemes] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const [sessionResponses, setSessionResponses] = useState({});

  // Guided journaling themes with detailed prompts
  const guidedThemes = {
    selfGrowth: {
      title: "Self-Growth & Personal Development",
      icon: "fas fa-seedling",
      description: "Reflect on your personal journey and areas for development",
      duration: "15-20 minutes",
      prompts: [
        {
          question: "What is one area of your life where you'd like to grow?",
          explanation: "Consider relationships, career, health, skills, or personal qualities."
        },
        {
          question: "What strengths do you already possess that can help you in this growth?",
          explanation: "Think about past successes and inherent abilities."
        },
        {
          question: "What is one small step you can take this week toward this growth?",
          explanation: "Break it down into something achievable and specific."
        },
        {
          question: "What might hold you back, and how can you overcome it?",
          explanation: "Identify potential obstacles and solutions."
        },
        {
          question: "How will your life be different once you've made progress in this area?",
          explanation: "Visualize the positive outcomes."
        }
      ]
    },
    productivity: {
      title: "Productivity & Focus",
      icon: "fas fa-tasks",
      description: "Examine your work habits and efficiency",
      duration: "10-15 minutes",
      prompts: [
        {
          question: "What are your most important priorities right now?",
          explanation: "Consider professional and personal priorities."
        },
        {
          question: "What distractions tend to pull you away from these priorities?",
          explanation: "Identify internal and external distractions."
        },
        {
          question: "What time of day are you most productive and focused?",
          explanation: "Reflect on your natural energy patterns."
        },
        {
          question: "What one change could you make to improve your focus?",
          explanation: "Think about environment, habits, or tools."
        },
        {
          question: "How will you reward yourself for maintaining focus?",
          explanation: "Consider meaningful incentives."
        }
      ]
    },
    healing: {
      title: "Healing & Emotional Wellness",
      icon: "fas fa-heart",
      description: "Process emotions and promote inner healing",
      duration: "20-25 minutes",
      prompts: [
        {
          question: "What emotions are you experiencing most strongly right now?",
          explanation: "Name them without judgment."
        },
        {
          question: "Where do you feel these emotions in your body?",
          explanation: "Notice physical sensations associated with emotions."
        },
        {
          question: "What do these emotions need you to acknowledge?",
          explanation: "Listen to what your emotions might be telling you."
        },
        {
          question: "What has helped you cope with difficult emotions in the past?",
          explanation: "Recall healthy coping strategies."
        },
        {
          question: "What kindness can you offer yourself in this moment?",
          explanation: "Practice self-compassion."
        }
      ]
    },
    gratitude: {
      title: "Gratitude & Appreciation",
      icon: "fas fa-hands-heart",
      description: "Cultivate thankfulness and positive focus",
      duration: "10-15 minutes",
      prompts: [
        {
          question: "What three things are you most grateful for today?",
          explanation: "They can be big or small."
        },
        {
          question: "Who has positively impacted your life recently?",
          explanation: "Consider specific people and their actions."
        },
        {
          question: "What challenges have taught you something valuable?",
          explanation: "Find the silver linings in difficulties."
        },
        {
          question: "What simple pleasures brought you joy today?",
          explanation: "Notice the small moments of happiness."
        },
        {
          question: "How can you express gratitude to others this week?",
          explanation: "Think about specific actions or words."
        }
      ]
    },
    relationships: {
      title: "Relationships & Connections",
      icon: "fas fa-users",
      description: "Explore your connections with others",
      duration: "15-20 minutes",
      prompts: [
        {
          question: "Which relationship feels most nourishing to you right now?",
          explanation: "Consider what makes it fulfilling."
        },
        {
          question: "What do you need from your important relationships?",
          explanation: "Identify your emotional needs."
        },
        {
          question: "How can you better show up for the people you care about?",
          explanation: "Think about presence, attention, and support."
        },
        {
          question: "Are there relationships that need boundaries or attention?",
          explanation: "Reflect on relationships that may need adjustment."
        },
        {
          question: "What qualities do you value most in your relationships?",
          explanation: "Consider trust, respect, honesty, etc."
        }
      ]
    },
    creativity: {
      title: "Creativity & Inspiration",
      icon: "fas fa-palette",
      description: "Spark new ideas and creative thinking",
      duration: "15-20 minutes",
      prompts: [
        {
          question: "What ideas or projects have been capturing your imagination?",
          explanation: "Notice what naturally draws your interest."
        },
        {
          question: "When do you feel most creative and inspired?",
          explanation: "Identify conditions that foster creativity."
        },
        {
          question: "What fears or blocks get in the way of your creativity?",
          explanation: "Acknowledge internal obstacles."
        },
        {
          question: "How can you incorporate more creative expression into your life?",
          explanation: "Think about small, regular practices."
        },
        {
          question: "What would you create if you had no limitations?",
          explanation: "Dream big without constraints."
        }
      ]
    }
  };

  // Start a guided session
  const startSession = (themeKey) => {
    setSelectedTheme(guidedThemes[themeKey]);
    setShowThemes(false);
    setCurrentStep(0);
    setSessionResponses({});
    
    // Notify parent component if needed
    if (onStartGuidedSession) {
      onStartGuidedSession(guidedThemes[themeKey].title);
    }
  };

  // Go back to theme selection
  const backToThemes = () => {
    setSelectedTheme(null);
    setShowThemes(true);
    setCurrentStep(0);
  };

  // Navigate to next prompt
  const nextStep = () => {
    if (currentStep < selectedTheme.prompts.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Session complete
      completeSession();
    }
  };

  // Navigate to previous prompt
  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Handle response input
  const handleResponseChange = (response) => {
    setSessionResponses(prev => ({
      ...prev,
      [currentStep]: response
    }));
  };

  // Complete the session
  const completeSession = () => {
    // Format all responses into a journal entry
    let entryContent = `# ${selectedTheme.title} Reflection\n\n`;
    
    selectedTheme.prompts.forEach((prompt, index) => {
      entryContent += `## ${prompt.question}\n`;
      if (sessionResponses[index]) {
        entryContent += `${sessionResponses[index]}\n\n`;
      } else {
        entryContent += `[Your response here]\n\n`;
      }
    });
    
    // Add reflection summary
    entryContent += `## Session Reflection\nWhat insights did you gain from this guided journaling session?\n\n`;
    
    // Pass the content to the parent component
    if (onStartGuidedSession) {
      onStartGuidedSession(entryContent);
    }
    
    // Return to themes
    backToThemes();
  };

  // Save current response to active entry
  const saveToCurrentEntry = () => {
    if (activeEntry && sessionResponses[currentStep]) {
      const currentPrompt = selectedTheme.prompts[currentStep];
      const responseText = `\n\n## ${currentPrompt.question}\n${sessionResponses[currentStep]}`;
      
      if (onStartGuidedSession) {
        onStartGuidedSession(responseText);
      }
    }
  };

  // Calculate progress
  const progress = selectedTheme ? 
    Math.round((currentStep / selectedTheme.prompts.length) * 100) : 0;

  return (
    <div className="guided-journaling">
      {showThemes ? (
        <>
          <div className="guided-header">
            <h2><i className="fas fa-compass"></i> Guided Journaling</h2>
            <p>Structured reflection themes to deepen your journaling practice</p>
          </div>

          <div className="themes-grid">
            {Object.entries(guidedThemes).map(([key, theme]) => (
              <div 
                key={key} 
                className="theme-card"
                onClick={() => startSession(key)}
              >
                <div className="theme-icon">
                  <i className={theme.icon}></i>
                </div>
                <h3>{theme.title}</h3>
                <p>{theme.description}</p>
                <div className="theme-meta">
                  <span className="duration">
                    <i className="fas fa-clock"></i> {theme.duration}
                  </span>
                  <span className="prompts-count">
                    {theme.prompts.length} prompts
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="guided-session">
          <div className="session-header">
            <button onClick={backToThemes} className="back-button">
              <i className="fas fa-arrow-left"></i> Back to Themes
            </button>
            <h3>
              <i className={selectedTheme.icon}></i> 
              {selectedTheme.title}
            </h3>
            <div className="session-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <span>Step {currentStep + 1} of {selectedTheme.prompts.length}</span>
            </div>
          </div>

          <div className="prompt-container">
            <div className="current-prompt">
              <h4>{selectedTheme.prompts[currentStep].question}</h4>
              <p className="prompt-explanation">
                {selectedTheme.prompts[currentStep].explanation}
              </p>
              
              <div className="response-area">
                <textarea
                  value={sessionResponses[currentStep] || ''}
                  onChange={(e) => handleResponseChange(e.target.value)}
                  placeholder="Write your response here..."
                  rows={6}
                />
              </div>
            </div>

            <div className="session-actions">
              <button 
                onClick={prevStep} 
                disabled={currentStep === 0}
                className="nav-button prev-button"
              >
                <i className="fas fa-chevron-left"></i> Previous
              </button>
              
              <button 
                onClick={saveToCurrentEntry}
                disabled={!sessionResponses[currentStep]}
                className="save-button"
              >
                <i className="fas fa-save"></i> Save to Entry
              </button>
              
              <button 
                onClick={nextStep} 
                className="nav-button next-button"
              >
                {currentStep === selectedTheme.prompts.length - 1 ? (
                  <>Complete <i className="fas fa-check"></i></>
                ) : (
                  <>Next <i className="fas fa-chevron-right"></i></>
                )}
              </button>
            </div>
          </div>

          <div className="session-tips">
            <h4><i className="fas fa-lightbulb"></i> Journaling Tip</h4>
            <p>
              {currentStep === 0 ? "There are no right or wrong answers. Write freely without self-judgment." :
               currentStep === selectedTheme.prompts.length - 1 ? "Review your responses to see patterns and insights." :
               "Try to write for at least 2-3 minutes per prompt for deeper reflection."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

// Add this component after the existing components
export const ReflectionQuestions = ({ entries, activeEntry, onQuestionSelect }) => {
  const [questions, setQuestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Categories for reflection questions
  const categories = {
    all: "All Questions",
    patterns: "Patterns & Trends",
    emotions: "Emotions & Feelings",
    relationships: "Relationships",
    growth: "Personal Growth",
    challenges: "Challenges & Solutions"
  };

  // Generate reflection questions based on past entries
  const generateQuestions = () => {
    setIsLoading(true);
    
    // Simulate AI processing time
    setTimeout(() => {
      let generatedQuestions = [];
      
      // Analyze entries for common themes and patterns
      const allContent = entries.map(entry => entry.content).join(' ');
      const recentEntries = entries.slice(0, 5); // Most recent 5 entries
      
      // Extract common topics
      const commonTopics = extractCommonTopics(allContent);
      
      // Extract emotional patterns
      const emotionalPatterns = extractEmotionalPatterns(entries);
      
      // Extract mentioned people
      const mentionedPeople = extractMentionedPeople(allContent);
      
      // Extract challenges and problems
      const challenges = extractChallenges(allContent);
      
      // Generate questions based on patterns
      if (commonTopics.length > 0) {
        commonTopics.forEach(topic => {
          generatedQuestions.push({
            question: `You've written about ${topic} several times. What makes this topic significant to you right now?`,
            category: 'patterns',
            type: 'pattern'
          });
          
          generatedQuestions.push({
            question: `How has your perspective on ${topic} evolved over time?`,
            category: 'patterns',
            type: 'evolution'
          });
        });
      }
      
      // Generate questions based on emotional patterns
      if (emotionalPatterns.positive.length > 0) {
        emotionalPatterns.positive.forEach(emotion => {
          generatedQuestions.push({
            question: `What specifically triggers feelings of ${emotion} for you, and how can you create more of those moments?`,
            category: 'emotions',
            type: 'positive'
          });
        });
      }
      
      if (emotionalPatterns.negative.length > 0) {
        emotionalPatterns.negative.forEach(emotion => {
          generatedQuestions.push({
            question: `When you feel ${emotion}, what healthy coping strategies work best for you?`,
            category: 'emotions',
            type: 'negative'
          });
        });
      }
      
      // Generate questions based on mentioned people
      if (mentionedPeople.length > 0) {
        mentionedPeople.forEach(person => {
          generatedQuestions.push({
            question: `How has your relationship with ${person} influenced you recently?`,
            category: 'relationships',
            type: 'influence'
          });
          
          generatedQuestions.push({
            question: `What do you appreciate most about ${person}, and how do you show it?`,
            category: 'relationships',
            type: 'appreciation'
          });
        });
      }
      
      // Generate questions based on challenges
      if (challenges.length > 0) {
        challenges.forEach(challenge => {
          generatedQuestions.push({
            question: `What have you learned from dealing with ${challenge}?`,
            category: 'challenges',
            type: 'learning'
          });
          
          generatedQuestions.push({
            question: `If you faced ${challenge} again, what would you do differently?`,
            category: 'challenges',
            type: 'future'
          });
        });
      }
      
      // Add some general growth questions
      generatedQuestions.push({
        question: "What's one small change you could make that would have a big impact on your life?",
        category: 'growth',
        type: 'change'
      });
      
      generatedQuestions.push({
        question: "What are you avoiding thinking about that might need your attention?",
        category: 'growth',
        type: 'avoidance'
      });
      
      generatedQuestions.push({
        question: "What values are most important to you right now, and how are you honoring them?",
        category: 'growth',
        type: 'values'
      });
      
      // If we have an active entry, generate specific questions about it
      if (activeEntry && activeEntry.content) {
        const entryQuestions = generateEntrySpecificQuestions(activeEntry);
        generatedQuestions = [...entryQuestions, ...generatedQuestions];
      }
      
      // Shuffle questions for variety
      generatedQuestions = shuffleArray(generatedQuestions).slice(0, 12); // Limit to 12 questions
      
      setQuestions(generatedQuestions);
      setIsLoading(false);
    }, 1200);
  };

  // Extract common topics from content
  const extractCommonTopics = (content) => {
    const commonWords = new Set(['the', 'and', 'is', 'in', 'to', 'of', 'for', 'on', 'with', 'at', 'by', 'a', 'an', 'i', 'my', 'me', 'was', 'were', 'this', 'that']);
    const words = content.toLowerCase().split(/\s+/);
    const wordCount = {};
    
    words.forEach(word => {
      const cleanWord = word.replace(/[^\w]/g, '');
      if (cleanWord.length > 4 && !commonWords.has(cleanWord)) {
        wordCount[cleanWord] = (wordCount[cleanWord] || 0) + 1;
      }
    });
    
    return Object.entries(wordCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([word]) => word);
  };

  // Extract emotional patterns from entries
  const extractEmotionalPatterns = (entries) => {
    const positiveWords = ['happy', 'joy', 'love', 'excited', 'good', 'great', 'wonderful', 'beautiful', 'amazing', 'fantastic', 'proud', 'grateful'];
    const negativeWords = ['sad', 'angry', 'anxious', 'worried', 'stressed', 'frustrated', 'disappointed', 'tired', 'overwhelmed', 'lonely'];
    
    const positive = new Set();
    const negative = new Set();
    
    entries.forEach(entry => {
      const content = entry.content.toLowerCase();
      
      positiveWords.forEach(word => {
        if (content.includes(word)) {
          positive.add(word);
        }
      });
      
      negativeWords.forEach(word => {
        if (content.includes(word)) {
          negative.add(word);
        }
      });
    });
    
    return {
      positive: Array.from(positive).slice(0, 3),
      negative: Array.from(negative).slice(0, 3)
    };
  };

  // Extract mentioned people from content
  const extractMentionedPeople = (content) => {
    // Simple implementation - in a real app, you might use NLP
    const people = new Set();
    const namePatterns = [
      /(?:with|to|from|and|me and) ([A-Z][a-z]+)/g,
      /(?:my|our) ([A-Z][a-z]+)/g
    ];
    
    namePatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        // Filter out common words that might be mistakenly captured
        const commonNames = ['friend', 'mother', 'father', 'sister', 'brother', 'family', 'colleague', 'boss', 'doctor'];
        if (match[1] && !commonNames.includes(match[1].toLowerCase())) {
          people.add(match[1]);
        }
      }
    });
    
    return Array.from(people).slice(0, 3);
  };

  // Extract challenges from content
  const extractChallenges = (content) => {
    const challengeWords = ['problem', 'challenge', 'difficult', 'hard', 'struggle', 'issue', 'trouble', 'obstacle', 'setback'];
    const challenges = new Set();
    
    challengeWords.forEach(word => {
      if (content.toLowerCase().includes(word)) {
        challenges.add(word);
      }
    });
    
    return Array.from(challenges).slice(0, 3);
  };

  // Generate questions specific to the current entry
  const generateEntrySpecificQuestions = (entry) => {
    const questions = [];
    const content = entry.content.toLowerCase();
    
    // Questions about time references
    if (content.includes('yesterday')) {
      questions.push({
        question: "How did what happened yesterday influence today?",
        category: 'patterns',
        type: 'time'
      });
    }
    
    if (content.includes('tomorrow') || content.includes('next week')) {
      questions.push({
        question: "What can you do today to prepare for what's coming?",
        category: 'growth',
        type: 'preparation'
      });
    }
    
    // Questions about decisions
    if (content.includes('decided') || content.includes('choice') || content.includes('choose')) {
      questions.push({
        question: "What factors influenced your decision, and are you satisfied with the outcome?",
        category: 'challenges',
        type: 'decision'
      });
    }
    
    // Questions about learning
    if (content.includes('learned') || content.includes('realized') || content.includes('discovered')) {
      questions.push({
        question: "How will you apply what you've learned in other areas of your life?",
        category: 'growth',
        type: 'application'
      });
    }
    
    return questions;
  };

  // Shuffle array for randomness
  const shuffleArray = (array) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  // Filter questions by category
  const filteredQuestions = selectedCategory === 'all' 
    ? questions 
    : questions.filter(q => q.category === selectedCategory);

  // Initialize questions on component mount
  useEffect(() => {
    if (entries.length > 0) {
      generateQuestions();
    }
  }, [entries, activeEntry]);

  return (
    <div className="reflection-questions">
      <div className="questions-header">
        <h3><i className="fas fa-question-circle"></i> Reflection Questions</h3>
        <button 
          onClick={generateQuestions} 
          disabled={isLoading}
          className="refresh-questions-btn"
          title="Generate new questions"
        >
          <i className={`fas ${isLoading ? 'fa-spinner fa-spin' : 'fa-sync-alt'}`}></i>
        </button>
      </div>

      <div className="category-filters">
        <span>Filter:</span>
        {Object.entries(categories).map(([key, label]) => (
          <button
            key={key}
            className={`category-btn ${selectedCategory === key ? 'active' : ''}`}
            onClick={() => setSelectedCategory(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="questions-loading">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Analyzing your journal for personalized questions...</p>
        </div>
      ) : filteredQuestions.length > 0 ? (
        <div className="questions-list">
          {filteredQuestions.map((q, index) => (
            <div key={index} className="question-item">
              <div className="question-text">{q.question}</div>
              <button 
                onClick={() => onQuestionSelect(q.question)}
                className="use-question-btn"
                title="Add to journal entry"
              >
                <i className="fas fa-pen"></i>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-questions">
          <i className="fas fa-search"></i>
          <p>Write more journal entries to get personalized reflection questions.</p>
        </div>
      )}

      <div className="questions-tips">
        <h4><i className="fas fa-lightbulb"></i> How to Use Reflection Questions</h4>
        <ul>
          <li>Choose questions that resonate with you</li>
          <li>Set aside dedicated time for reflection</li>
          <li>Write freely without self-judgment</li>
          <li>Return to previous answers to track your growth</li>
        </ul>
      </div>
    </div>
  );
};

// Add this component after the existing components
export const DailyAffirmations = ({ entries, mood, onAddAffirmation }) => {
  const [affirmations, setAffirmations] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [savedAffirmations, setSavedAffirmations] = useState([]);
  const [showSaved, setShowSaved] = useState(false);

  // Affirmation templates categorized by mental state
  const affirmationTemplates = {
    // For when feeling anxious or stressed
    anxious: [
      "I am safe in this moment, and I trust myself to handle whatever comes my way.",
      "I release what I cannot control and focus on what I can influence.",
      "My breath is calm, my mind is at peace, and my body is relaxed.",
      "I am capable of navigating challenges with grace and resilience.",
      "I give myself permission to take things one step at a time.",
      "I trust the process of life and let go of the need to control outcomes.",
      "I am grounded, centered, and connected to the present moment."
    ],
    
    // For when feeling sad or low
    sad: [
      "I allow myself to feel what I feel without judgment.",
      "This too shall pass, and I will emerge stronger.",
      "I am worthy of love, joy, and all good things.",
      "My feelings are valid, and I honor them with compassion.",
      "I am surrounded by love even when I feel alone.",
      "I give myself permission to rest and heal.",
      "My heart is open to receiving comfort and kindness."
    ],
    
    // For when feeling unmotivated or stuck
    unmotivated: [
      "I take small steps forward, and each step matters.",
      "My energy and motivation grow with each action I take.",
      "I am capable of creating positive change in my life.",
      "I release perfectionism and embrace progress.",
      "My potential is greater than any obstacle I face.",
      "I am inspired and motivated to pursue my goals.",
      "I trust that momentum will build as I begin."
    ],
    
    // For when feeling doubtful or insecure
    doubtful: [
      "I trust myself and my abilities completely.",
      "I am enough exactly as I am in this moment.",
      "I release the need for external validation.",
      "My worth is not determined by my achievements.",
      "I believe in myself and my unique journey.",
      "I am confident in my decisions and choices.",
      "I embrace my imperfections as part of my beauty."
    ],
    
    // For general positivity and maintenance
    general: [
      "I am worthy of love, respect, and happiness.",
      "I radiate positivity and attract good things into my life.",
      "I am constantly growing and evolving into my best self.",
      "I choose thoughts that nourish and support me.",
      "I am grateful for all the blessings in my life.",
      "I trust the journey and embrace the lessons it brings.",
      "I am open to receiving abundance in all forms."
    ],
    
    // For relationship-focused affirmations
    relationships: [
      "I attract healthy, loving relationships into my life.",
      "I communicate my needs clearly and with compassion.",
      "I set boundaries that honor my well-being.",
      "I give and receive love freely and openly.",
      "I am surrounded by people who uplift and support me.",
      "I forgive others and myself for past mistakes.",
      "I nurture connections that bring joy to my life."
    ],
    
    // For productivity and goal achievement
    productive: [
      "I am focused and productive with my time and energy.",
      "I accomplish my goals with ease and efficiency.",
      "I am disciplined and consistent in my actions.",
      "I prioritize tasks that align with my values.",
      "I complete what I start with determination.",
      "I am organized and in control of my responsibilities.",
      "I make progress every day toward my dreams."
    ]
  };

  // Analyze entries to determine mental state and generate appropriate affirmations
  const generateAffirmations = () => {
    setIsGenerating(true);
    
    // Simulate AI processing time
    setTimeout(() => {
      // Determine mental state based on mood and recent entries
      const mentalState = analyzeMentalState(entries, mood);
      
      // Select appropriate affirmation templates
      let selectedTemplates = [...affirmationTemplates.general];
      
      // Add specialized affirmations based on mental state
      if (mentalState.includes('anxious') && affirmationTemplates.anxious) {
        selectedTemplates = [...selectedTemplates, ...affirmationTemplates.anxious];
      }
      
      if (mentalState.includes('sad') && affirmationTemplates.sad) {
        selectedTemplates = [...selectedTemplates, ...affirmationTemplates.sad];
      }
      
      if (mentalState.includes('unmotivated') && affirmationTemplates.unmotivated) {
        selectedTemplates = [...selectedTemplates, ...affirmationTemplates.unmotivated];
      }
      
      if (mentalState.includes('doubtful') && affirmationTemplates.doubtful) {
        selectedTemplates = [...selectedTemplates, ...affirmationTemplates.doubtful];
      }
      
      // Add relationship affirmations if relationships are a common theme
      if (hasRelationshipTheme(entries)) {
        selectedTemplates = [...selectedTemplates, ...affirmationTemplates.relationships];
      }
      
      // Add productivity affirmations if goals are mentioned
      if (hasProductivityTheme(entries)) {
        selectedTemplates = [...selectedTemplates, ...affirmationTemplates.productive];
      }
      
      // Select 3 random affirmations
      const selectedAffirmations = [];
      const usedIndices = new Set();
      
      while (selectedAffirmations.length < 3 && usedIndices.size < selectedTemplates.length) {
        const randomIndex = Math.floor(Math.random() * selectedTemplates.length);
        if (!usedIndices.has(randomIndex)) {
          usedIndices.add(randomIndex);
          selectedAffirmations.push({
            text: selectedTemplates[randomIndex],
            category: mentalState.join(', '),
            timestamp: new Date().toISOString()
          });
        }
      }
      
      setAffirmations(selectedAffirmations);
      setIsGenerating(false);
    }, 1500);
  };

  // Analyze mental state based on entries and current mood
  const analyzeMentalState = (entries, currentMood) => {
    const states = [];
    const recentEntries = entries.slice(0, 5); // Analyze most recent entries
    
    // Check current mood
    if (currentMood === 'Sad') states.push('sad');
    if (currentMood === 'Anxious') states.push('anxious');
    
    // Analyze content for emotional cues
    const allContent = recentEntries.map(entry => entry.content).join(' ').toLowerCase();
    
    // Check for anxiety indicators
    const anxietyWords = ['worry', 'anxious', 'stress', 'overwhelm', 'nervous', 'panic', 'fear'];
    if (anxietyWords.some(word => allContent.includes(word))) {
      states.push('anxious');
    }
    
    // Check for sadness indicators
    const sadnessWords = ['sad', 'depress', 'lonely', 'hurt', 'disappoint', 'grief', 'loss'];
    if (sadnessWords.some(word => allContent.includes(word))) {
      states.push('sad');
    }
    
    // Check for motivation issues
    const motivationWords = ['tired', 'exhaust', 'unmotivat', 'procrastinat', 'stuck', 'lazy'];
    if (motivationWords.some(word => allContent.includes(word))) {
      states.push('unmotivated');
    }
    
    // Check for self-doubt
    const doubtWords = ['doubt', 'insecure', 'not good enough', 'imposter', 'worthless', 'failure'];
    if (doubtWords.some(word => allContent.includes(word))) {
      states.push('doubtful');
    }
    
    // If no specific states detected, return general
    if (states.length === 0) {
      states.push('general');
    }
    
    return states;
  };

  // Check if relationships are a common theme
  const hasRelationshipTheme = (entries) => {
    const relationshipWords = ['friend', 'partner', 'family', 'relationship', 'love', 'argument', 'connect'];
    const allContent = entries.map(entry => entry.content).join(' ').toLowerCase();
    return relationshipWords.some(word => allContent.includes(word));
  };

  // Check if productivity is a common theme
  const hasProductivityTheme = (entries) => {
    const productivityWords = ['goal', 'project', 'work', 'task', 'productive', 'efficient', 'deadline'];
    const allContent = entries.map(entry => entry.content).join(' ').toLowerCase();
    return productivityWords.some(word => allContent.includes(word));
  };

  // Save an affirmation to favorites
  const saveAffirmation = (affirmation) => {
    const updatedSaved = [...savedAffirmations, {...affirmation, savedDate: new Date().toISOString()}];
    setSavedAffirmations(updatedSaved);
    
    // Save to localStorage
    localStorage.setItem('mindscribe_saved_affirmations', JSON.stringify(updatedSaved));
  };

  // Remove an affirmation from favorites
  const removeSavedAffirmation = (index) => {
    const updatedSaved = savedAffirmations.filter((_, i) => i !== index);
    setSavedAffirmations(updatedSaved);
    
    // Update localStorage
    localStorage.setItem('mindscribe_saved_affirmations', JSON.stringify(updatedSaved));
  };

  // Load saved affirmations from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('mindscribe_saved_affirmations');
    if (saved) {
      setSavedAffirmations(JSON.parse(saved));
    }
    
    // Generate affirmations on component mount
    if (entries.length > 0) {
      generateAffirmations();
    }
  }, [entries, mood]);

  return (
    <div className="daily-affirmations">
      <div className="affirmations-header">
        <h3><i className="fas fa-feather-alt"></i> Daily Affirmations</h3>
        <div className="affirmations-actions">
          <button 
            onClick={() => setShowSaved(!showSaved)}
            className="toggle-saved-btn"
          >
            <i className="fas fa-bookmark"></i> {showSaved ? 'New Affirmations' : 'Saved'}
          </button>
          <button 
            onClick={generateAffirmations} 
            disabled={isGenerating}
            className="refresh-affirmations-btn"
            title="Generate new affirmations"
          >
            <i className={`fas ${isGenerating ? 'fa-spinner fa-spin' : 'fa-sync-alt'}`}></i>
          </button>
        </div>
      </div>

      {showSaved ? (
        <>
          <div className="saved-section">
            <h4>Your Saved Affirmations</h4>
            
            {savedAffirmations.length > 0 ? (
              <div className="affirmations-list">
                {savedAffirmations.map((affirmation, index) => (
                  <div key={index} className="affirmation-item saved">
                    <div className="affirmation-text">{affirmation.text}</div>
                    <div className="affirmation-actions">
                      <button 
                        onClick={() => onAddAffirmation(affirmation.text)}
                        className="use-affirmation-btn"
                        title="Add to journal"
                      >
                        <i className="fas fa-pen"></i>
                      </button>
                      <button 
                        onClick={() => removeSavedAffirmation(index)}
                        className="remove-affirmation-btn"
                        title="Remove from saved"
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    </div>
                    <div className="affirmation-meta">
                      Saved on {new Date(affirmation.savedDate).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-saved">
                <i className="fas fa-bookmark"></i>
                <p>You haven't saved any affirmations yet.</p>
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          {isGenerating ? (
            <div className="affirmations-loading">
              <i className="fas fa-spinner fa-spin"></i>
              <p>Creating personalized affirmations based on your journal...</p>
            </div>
          ) : affirmations.length > 0 ? (
            <>
              <div className="affirmations-intro">
                <p>Based on your recent entries and current mood, here are affirmations tailored for you:</p>
              </div>
              
              <div className="affirmations-list">
                {affirmations.map((affirmation, index) => (
                  <div key={index} className="affirmation-item">
                    <div className="affirmation-text">{affirmation.text}</div>
                    <div className="affirmation-actions">
                      <button 
                        onClick={() => onAddAffirmation(affirmation.text)}
                        className="use-affirmation-btn"
                        title="Add to journal"
                      >
                        <i className="fas fa-pen"></i>
                      </button>
                      <button 
                        onClick={() => saveAffirmation(affirmation)}
                        className="save-affirmation-btn"
                        title="Save affirmation"
                      >
                        <i className="fas fa-bookmark"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="affirmations-tips">
                <h4><i className="fas fa-lightbulb"></i> How to Use Affirmations</h4>
                <ul>
                  <li>Repeat your affirmations daily, preferably in the morning</li>
                  <li>Say them out loud with conviction and emotion</li>
                  <li>Write them down in your journal to reinforce them</li>
                  <li>Visualize yourself embodying the qualities in your affirmations</li>
                  <li>Choose 1-2 affirmations to focus on each day</li>
                </ul>
              </div>
            </>
          ) : (
            <div className="no-affirmations">
              <i className="fas fa-feather-alt"></i>
              <p>Write some journal entries to get personalized affirmations.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// Add this component after the existing components
export const SelfImprovementTips = ({ entries, onAddTipToJournal }) => {
  const [improvementTips, setImprovementTips] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [savedTips, setSavedTips] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');

  // Categories for improvement tips
  const categories = {
    all: "All Tips",
    mindset: "Mindset",
    habits: "Habits & Routines",
    relationships: "Relationships",
    productivity: "Productivity",
    wellness: "Wellness",
    goals: "Goals & Growth"
  };

  // Analyze entries to extract struggles and generate improvement tips
  const analyzeForImprovementTips = () => {
    setIsAnalyzing(true);
    
    // Simulate AI processing time
    setTimeout(() => {
      const tips = [];
      const recentEntries = entries.slice(0, 10); // Analyze most recent entries
      
      // Extract common struggles and patterns
      const struggles = extractStruggles(recentEntries);
      const patterns = identifyPatterns(recentEntries);
      const strengths = identifyStrengths(recentEntries);
      
      // Generate tips based on struggles
      struggles.forEach(struggle => {
        const tip = generateTipFromStruggle(struggle);
        if (tip) tips.push(tip);
      });
      
      // Generate tips based on patterns
      patterns.forEach(pattern => {
        const tip = generateTipFromPattern(pattern);
        if (tip) tips.push(tip);
      });
      
      // Generate tips based on strengths
      strengths.forEach(strength => {
        const tip = generateTipFromStrength(strength);
        if (tip) tips.push(tip);
      });
      
      // Add some general tips if we don't have enough
      if (tips.length < 3) {
        tips.push(...getGeneralImprovementTips().slice(0, 3 - tips.length));
      }
      
      // Remove duplicates and limit to 5 tips
      const uniqueTips = [];
      const tipTexts = new Set();
      
      tips.forEach(tip => {
        if (!tipTexts.has(tip.text)) {
          tipTexts.add(tip.text);
          uniqueTips.push(tip);
        }
      });
      
      setImprovementTips(uniqueTips.slice(0, 5));
      setIsAnalyzing(false);
    }, 2000);
  };

  // Extract struggles from entries
  const extractStruggles = (entries) => {
    const struggles = [];
    const struggleWords = [
      'struggle', 'difficult', 'hard', 'challenge', 'problem', 'issue', 
      'trouble', 'frustrat', 'overwhelm', 'stress', 'anxious', 'worry'
    ];
    
    entries.forEach(entry => {
      const content = entry.content.toLowerCase();
      const sentences = content.split(/[.!?]+/);
      
      sentences.forEach(sentence => {
        if (struggleWords.some(word => sentence.includes(word)) && sentence.length > 20) {
          // Extract the main struggle from the sentence
          const struggle = sentence.trim();
          struggles.push({
            text: struggle,
            date: entry.date,
            mood: entry.mood
          });
        }
      });
    });
    
    return struggles.slice(0, 5); // Return top 5 struggles
  };

  // Identify patterns in entries
  const identifyPatterns = (entries) => {
    const patterns = [];
    
    // Pattern 1: Recurring negative emotions
    const emotionPatterns = identifyEmotionPatterns(entries);
    patterns.push(...emotionPatterns);
    
    // Pattern 2: Time-based patterns (e.g., always tired in mornings)
    const timePatterns = identifyTimePatterns(entries);
    patterns.push(...timePatterns);
    
    // Pattern 3: Relationship patterns
    const relationshipPatterns = identifyRelationshipPatterns(entries);
    patterns.push(...relationshipPatterns);
    
    return patterns.slice(0, 5); // Return top 5 patterns
  };

  // Identify emotion patterns
  const identifyEmotionPatterns = (entries) => {
    const patterns = [];
    const emotionEntries = {};
    
    entries.forEach(entry => {
      if (!emotionEntries[entry.mood]) {
        emotionEntries[entry.mood] = [];
      }
      emotionEntries[entry.mood].push(entry);
    });
    
    // Look for mood patterns
    Object.entries(emotionEntries).forEach(([mood, moodEntries]) => {
      if (moodEntries.length >= 3 && ['Sad', 'Anxious'].includes(mood)) {
        patterns.push({
          type: 'emotional',
          description: `Frequent ${mood.toLowerCase()} moods`,
          count: moodEntries.length,
          examples: moodEntries.slice(0, 2)
        });
      }
    });
    
    return patterns;
  };

  // Identify time-based patterns
  const identifyTimePatterns = (entries) => {
    const patterns = [];
    const timeKeywords = {
      morning: ['morning', 'am', 'wake up', 'breakfast'],
      afternoon: ['afternoon', 'lunch', 'pm', 'midday'],
      evening: ['evening', 'night', 'dinner', 'bedtime']
    };
    
    Object.entries(timeKeywords).forEach(([time, keywords]) => {
      const timeEntries = entries.filter(entry => 
        keywords.some(keyword => entry.content.toLowerCase().includes(keyword))
      );
      
      if (timeEntries.length >= 3) {
        // Check if these entries have a common mood or theme
        const moodCount = {};
        timeEntries.forEach(entry => {
          moodCount[entry.mood] = (moodCount[entry.mood] || 0) + 1;
        });
        
        const mostCommonMood = Object.entries(moodCount).sort((a, b) => b[1] - a[1])[0];
        
        if (mostCommonMood && mostCommonMood[1] >= timeEntries.length * 0.6) {
          patterns.push({
            type: 'temporal',
            description: `${time} entries often have ${mostCommonMood[0].toLowerCase()} mood`,
            time: time,
            mood: mostCommonMood[0],
            count: timeEntries.length
          });
        }
      }
    });
    
    return patterns;
  };

  // Identify relationship patterns
  const identifyRelationshipPatterns = (entries) => {
    const patterns = [];
    const peopleMentions = {};
    
    entries.forEach(entry => {
      const people = extractMentionedPeople(entry.content);
      people.forEach(person => {
        if (!peopleMentions[person]) {
          peopleMentions[person] = [];
        }
        peopleMentions[person].push(entry);
      });
    });
    
    // Look for patterns with frequently mentioned people
    Object.entries(peopleMentions).forEach(([person, personEntries]) => {
      if (personEntries.length >= 3) {
        const moodCount = {};
        personEntries.forEach(entry => {
          moodCount[entry.mood] = (moodCount[entry.mood] || 0) + 1;
        });
        
        const mostCommonMood = Object.entries(moodCount).sort((a, b) => b[1] - a[1])[0];
        
        patterns.push({
          type: 'relational',
          description: `Entries mentioning ${person} often have ${mostCommonMood[0].toLowerCase()} mood`,
          person: person,
          mood: mostCommonMood[0],
          count: personEntries.length
        });
      }
    });
    
    return patterns;
  };

  // Extract mentioned people from content
  const extractMentionedPeople = (content) => {
    const people = new Set();
    const namePatterns = [
      /(?:with|to|from|and|me and) ([A-Z][a-z]+)/g,
      /(?:my|our) ([A-Z][a-z]+)/g
    ];
    
    namePatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        const commonNames = ['friend', 'mother', 'father', 'sister', 'brother', 'family', 'colleague', 'boss', 'doctor'];
        if (match[1] && !commonNames.includes(match[1].toLowerCase())) {
          people.add(match[1]);
        }
      }
    });
    
    return Array.from(people);
  };

  // Identify strengths from entries
  const identifyStrengths = (entries) => {
    const strengths = [];
    const strengthWords = [
      'succeed', 'achieve', 'proud', 'happy', 'excited', 'good at', 'skill', 
      'talent', 'strength', ' overcome', 'manage', 'handle', 'resolve'
    ];
    
    entries.forEach(entry => {
      const content = entry.content.toLowerCase();
      const sentences = content.split(/[.!?]+/);
      
      sentences.forEach(sentence => {
        if (strengthWords.some(word => sentence.includes(word)) && sentence.length > 20) {
          strengths.push({
            text: sentence.trim(),
            date: entry.date,
            mood: entry.mood
          });
        }
      });
    });
    
    return strengths.slice(0, 3); // Return top 3 strengths
  };

  // Generate improvement tip from a struggle
  const generateTipFromStruggle = (struggle) => {
    const struggleText = struggle.text.toLowerCase();
    
    if (struggleText.includes('time') || struggleText.includes('busy') || struggleText.includes('schedule')) {
      return {
        text: "Try time-blocking your day to allocate specific periods for important tasks and reduce feeling overwhelmed.",
        category: 'productivity',
        basedOn: `Based on your entry about: "${struggle.text.substring(0, 60)}..."`,
        actionSteps: [
          "Identify your 3 most important tasks each day",
          "Schedule them in your calendar first",
          "Use a timer to work in focused intervals"
        ]
      };
    }
    
    if (struggleText.includes('tired') || struggleText.includes('energy') || struggleText.includes('sleep')) {
      return {
        text: "Establish a consistent sleep routine and consider tracking your energy levels throughout the day.",
        category: 'wellness',
        basedOn: `Based on your entry about: "${struggle.text.substring(0, 60)}..."`,
        actionSteps: [
          "Aim for 7-8 hours of sleep at consistent times",
          "Reduce screen time 1 hour before bed",
          "Notice what activities drain or boost your energy"
        ]
      };
    }
    
    if (struggleText.includes('worry') || struggleText.includes('anxious') || struggleText.includes('stress')) {
      return {
        text: "Practice mindfulness meditation for 5-10 minutes daily to reduce anxiety and improve focus.",
        category: 'mindset',
        basedOn: `Based on your entry about: "${struggle.text.substring(0, 60)}..."`,
        actionSteps: [
          "Download a meditation app for guided sessions",
          "Schedule 5 minutes each morning for breathing exercises",
          "Notice anxious thoughts without judgment"
        ]
      };
    }
    
    if (struggleText.includes('friend') || struggleText.includes('family') || struggleText.includes('relationship')) {
      return {
        text: "Practice active listening in conversations by focusing completely on the other person without planning your response.",
        category: 'relationships',
        basedOn: `Based on your entry about: "${struggle.text.substring(0, 60)}..."`,
        actionSteps: [
          "Put away distractions during important conversations",
          "Paraphrase what you heard to ensure understanding",
          "Ask open-ended questions to deepen connections"
        ]
      };
    }
    
    // Default tip for unrecognized struggle patterns
    return {
      text: "When facing challenges, break them down into smaller, manageable steps and celebrate small victories along the way.",
      category: 'mindset',
      basedOn: `Based on your entry about: "${struggle.text.substring(0, 60)}..."`,
      actionSteps: [
        "Identify one small action you can take today",
        "Acknowledge your progress, no matter how small",
        "Adjust your approach based on what you learn"
      ]
    };
  };

  // Generate improvement tip from a pattern
  const generateTipFromPattern = (pattern) => {
    if (pattern.type === 'emotional' && pattern.mood === 'Sad') {
      return {
        text: "Create a 'joy list' of activities that reliably boost your mood and schedule them regularly.",
        category: 'mindset',
        basedOn: `Based on your pattern of frequent sad moods`,
        actionSteps: [
          "List 5-10 activities that make you happy",
          "Schedule at least one daily",
          "Notice how your mood changes after these activities"
        ]
      };
    }
    
    if (pattern.type === 'temporal' && pattern.time === 'morning' && pattern.mood === 'Sad') {
      return {
        text: "Establish a morning routine that includes something you look forward to, making mornings more enjoyable.",
        category: 'habits',
        basedOn: `Based on your pattern of sad moods in the morning`,
        actionSteps: [
          "Identify one enjoyable morning activity",
          "Prepare for it the night before",
          "Track how this affects your morning mood"
        ]
      };
    }
    
    if (pattern.type === 'relational') {
      return {
        text: "Practice setting healthy boundaries in relationships that frequently affect your mood negatively.",
        category: 'relationships',
        basedOn: `Based on your pattern with ${pattern.person}`,
        actionSteps: [
          "Identify what boundaries you need",
          "Practice communicating them clearly and kindly",
          "Notice how boundaries affect the relationship dynamic"
        ]
      };
    }
    
    return null;
  };

  // Generate improvement tip from a strength
  const generateTipFromStrength = (strength) => {
    return {
      text: "Leverage your demonstrated resilience by applying similar strategies to current challenges.",
      category: 'mindset',
      basedOn: `Based on your strength: "${strength.text.substring(0, 60)}..."`,
      actionSteps: [
        "Identify what worked well in past successes",
        "Apply similar approaches to current situations",
        "Acknowledge your capability to overcome challenges"
      ]
    };
  };

  // Get general improvement tips
  const getGeneralImprovementTips = () => {
    return [
      {
        text: "Practice gratitude by writing down three things you're thankful for each day.",
        category: 'mindset',
        basedOn: "General well-being practice",
        actionSteps: [
          "Keep a gratitude journal by your bed",
          "Write in it each morning or evening",
          "Be specific about what you appreciate"
        ]
      },
      {
        text: "Incorporate 15-30 minutes of physical activity into your daily routine to boost mood and energy.",
        category: 'wellness',
        basedOn: "Research on exercise and mental health",
        actionSteps: [
          "Choose an activity you enjoy",
          "Schedule it at a consistent time",
          "Start small and gradually increase duration"
        ]
      },
      {
        text: "Set specific, measurable goals to give direction to your personal growth efforts.",
        category: 'goals',
        basedOn: "Goal-setting theory",
        actionSteps: [
          "Define what you want to achieve clearly",
          "Break it down into smaller steps",
          "Set deadlines for each step"
        ]
      }
    ];
  };

  // Save a tip to favorites
  const saveTip = (tip) => {
    const updatedSaved = [...savedTips, {...tip, savedDate: new Date().toISOString()}];
    setSavedTips(updatedSaved);
    
    // Save to localStorage
    localStorage.setItem('mindscribe_saved_tips', JSON.stringify(updatedSaved));
  };

  // Remove a tip from favorites
  const removeSavedTip = (index) => {
    const updatedSaved = savedTips.filter((_, i) => i !== index);
    setSavedTips(updatedSaved);
    
    // Update localStorage
    localStorage.setItem('mindscribe_saved_tips', JSON.stringify(updatedSaved));
  };

  // Filter tips by category
  const filteredTips = activeCategory === 'all' 
    ? improvementTips 
    : improvementTips.filter(tip => tip.category === activeCategory);

  // Load saved tips from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('mindscribe_saved_tips');
    if (saved) {
      setSavedTips(JSON.parse(saved));
    }
    
    // Generate tips on component mount
    if (entries.length > 0) {
      analyzeForImprovementTips();
    }
  }, [entries]);

  return (
    <div className="self-improvement-tips">
      <div className="tips-header">
        <h3><i className="fas fa-rocket"></i> Self-Improvement Tips</h3>
        <button 
          onClick={analyzeForImprovementTips} 
          disabled={isAnalyzing}
          className="refresh-tips-btn"
          title="Generate new tips"
        >
          <i className={`fas ${isAnalyzing ? 'fa-spinner fa-spin' : 'fa-sync-alt'}`}></i>
        </button>
      </div>

      <div className="category-filters">
        <span>Filter:</span>
        {Object.entries(categories).map(([key, label]) => (
          <button
            key={key}
            className={`category-btn ${activeCategory === key ? 'active' : ''}`}
            onClick={() => setActiveCategory(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {isAnalyzing ? (
        <div className="tips-loading">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Analyzing your journal for personalized improvement tips...</p>
        </div>
      ) : filteredTips.length > 0 ? (
        <div className="tips-list">
          {filteredTips.map((tip, index) => (
            <div key={index} className="tip-item">
              <div className="tip-content">
                <div className="tip-text">{tip.text}</div>
                <div className="tip-based-on">{tip.basedOn}</div>
                
                {tip.actionSteps && (
                  <div className="action-steps">
                    <h4>Action Steps:</h4>
                    <ul>
                      {tip.actionSteps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              
              <div className="tip-actions">
                <button 
                  onClick={() => onAddTipToJournal(tip.text)}
                  className="use-tip-btn"
                  title="Add to journal"
                >
                  <i className="fas fa-pen"></i>
                </button>
                <button 
                  onClick={() => saveTip(tip)}
                  className="save-tip-btn"
                  title="Save tip"
                >
                  <i className="fas fa-bookmark"></i>
                </button>
              </div>
              
              <div className="tip-category">
                <span className={`category-tag ${tip.category}`}>
                  {tip.category}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-tips">
          <i className="fas fa-rocket"></i>
          <p>Write more journal entries to get personalized improvement tips.</p>
        </div>
      )}

      {savedTips.length > 0 && (
        <div className="saved-tips-section">
          <h4><i className="fas fa-bookmark"></i> Saved Tips</h4>
          <div className="saved-tips-list">
            {savedTips.map((tip, index) => (
              <div key={index} className="saved-tip-item">
                <div className="saved-tip-text">{tip.text}</div>
                <div className="saved-tip-actions">
                  <button 
                    onClick={() => onAddTipToJournal(tip.text)}
                    className="use-tip-btn"
                    title="Add to journal"
                  >
                    <i className="fas fa-pen"></i>
                  </button>
                  <button 
                    onClick={() => removeSavedTip(index)}
                    className="remove-tip-btn"
                    title="Remove tip"
                  >
                    <i className="fas fa-trash"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="tips-info">
        <h4><i className="fas fa-info-circle"></i> About These Tips</h4>
        <p>These personalized suggestions are generated by analyzing patterns in your journal entries. 
        They're designed to help you build on your strengths and address challenges you've documented.</p>
      </div>
    </div>
  );
};

// Add this component after the existing components
export const PositiveHabits = ({ entries, onAddHabitJournal }) => {
  const [habits, setHabits] = useState([]);
  const [showHabitForm, setShowHabitForm] = useState(false);
  const [newHabit, setNewHabit] = useState({ name: '', frequency: 'daily', reminder: false, reminderTime: '20:00' });
  const [todayProgress, setTodayProgress] = useState({});
  const [showEncouragement, setShowEncouragement] = useState(false);
  const [encouragementMessage, setEncouragementMessage] = useState('');

  // Common positive habits to suggest
  const suggestedHabits = [
    { name: 'Morning journaling', description: 'Start your day with reflection', category: 'mindfulness' },
    { name: 'Evening gratitude', description: 'End your day with thankfulness', category: 'gratitude' },
    { name: 'Daily exercise', description: 'Move your body for 30 minutes', category: 'health' },
    { name: 'Meditation', description: '5-10 minutes of mindfulness', category: 'mindfulness' },
    { name: 'Reading', description: 'Read for 20 minutes', category: 'learning' },
    { name: 'Digital detox', description: '1 hour without screens before bed', category: 'wellness' },
    { name: 'Water intake', description: 'Drink 8 glasses of water', category: 'health' },
    { name: 'Kindness act', description: 'Do one kind thing for someone', category: 'relationships' }
  ];

  // Load habits from localStorage
  useEffect(() => {
    const savedHabits = localStorage.getItem('mindscribe_habits');
    const savedProgress = localStorage.getItem('mindscribe_habits_progress');
    
    if (savedHabits) {
      setHabits(JSON.parse(savedHabits));
    } else {
      // Set default habits if none exist
      setHabits([
        { 
          id: 1, 
          name: 'Daily journaling', 
          description: 'Write in your journal each day', 
          category: 'mindfulness', 
          frequency: 'daily', 
          reminder: true, 
          reminderTime: '20:00',
          streak: 0,
          bestStreak: 0,
          createdAt: new Date().toISOString()
        }
      ]);
    }
    
    if (savedProgress) {
      setTodayProgress(JSON.parse(savedProgress));
    }
  }, []);

  // Save habits to localStorage when they change
  useEffect(() => {
    localStorage.setItem('mindscribe_habits', JSON.stringify(habits));
  }, [habits]);

  // Save progress to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('mindscribe_habits_progress', JSON.stringify(todayProgress));
  }, [todayProgress]);

  // Check for habit completion based on journal entries
  useEffect(() => {
    if (habits.length > 0 && entries.length > 0) {
      const today = new Date().toISOString().split('T')[0];
      const todayEntry = entries.find(entry => entry.date === today);
      
      const updatedProgress = { ...todayProgress };
      let updatedHabits = [...habits];
      
      // Check if journaling habit is completed
      const journalingHabit = habits.find(h => h.name.toLowerCase().includes('journal'));
      if (journalingHabit && todayEntry) {
        updatedProgress[journalingHabit.id] = true;
        
        // Update streak
        const habitIndex = updatedHabits.findIndex(h => h.id === journalingHabit.id);
        if (habitIndex !== -1) {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split('T')[0];
          const yesterdayEntry = entries.find(entry => entry.date === yesterdayStr);
          
          if (yesterdayEntry) {
            // Continue streak
            updatedHabits[habitIndex].streak += 1;
            if (updatedHabits[habitIndex].streak > updatedHabits[habitIndex].bestStreak) {
              updatedHabits[habitIndex].bestStreak = updatedHabits[habitIndex].streak;
            }
          } else {
            // New streak
            updatedHabits[habitIndex].streak = 1;
            if (updatedHabits[habitIndex].bestStreak < 1) {
              updatedHabits[habitIndex].bestStreak = 1;
            }
          }
        }
      }
      
      setTodayProgress(updatedProgress);
      setHabits(updatedHabits);
    }
  }, [entries]);

  // Add a new habit
  const addHabit = () => {
    if (newHabit.name.trim()) {
      const habit = {
        id: Date.now(),
        name: newHabit.name,
        description: '',
        category: 'personal',
        frequency: newHabit.frequency,
        reminder: newHabit.reminder,
        reminderTime: newHabit.reminderTime,
        streak: 0,
        bestStreak: 0,
        createdAt: new Date().toISOString()
      };
      
      setHabits([...habits, habit]);
      setNewHabit({ name: '', frequency: 'daily', reminder: false, reminderTime: '20:00' });
      setShowHabitForm(false);
      
      // Show encouragement
      showRandomEncouragement('habit_added');
    }
  };

  // Remove a habit
  const removeHabit = (id) => {
    setHabits(habits.filter(habit => habit.id !== id));
    
    // Remove from progress
    const updatedProgress = { ...todayProgress };
    delete updatedProgress[id];
    setTodayProgress(updatedProgress);
  };

  // Toggle habit completion
  const toggleHabitCompletion = (id) => {
    const updatedProgress = { ...todayProgress };
    
    if (updatedProgress[id]) {
      delete updatedProgress[id];
    } else {
      updatedProgress[id] = true;
      
      // Update streak for this habit
      const updatedHabits = habits.map(habit => {
        if (habit.id === id) {
          const newStreak = habit.streak + 1;
          return {
            ...habit,
            streak: newStreak,
            bestStreak: Math.max(habit.bestStreak, newStreak)
          };
        }
        return habit;
      });
      
      setHabits(updatedHabits);
      
      // Show encouragement
      showRandomEncouragement('habit_completed');
    }
    
    setTodayProgress(updatedProgress);
  };

  // Add a suggested habit
  const addSuggestedHabit = (habit) => {
    const newHabit = {
      id: Date.now(),
      name: habit.name,
      description: habit.description,
      category: habit.category,
      frequency: 'daily',
      reminder: true,
      reminderTime: '20:00',
      streak: 0,
      bestStreak: 0,
      createdAt: new Date().toISOString()
    };
    
    setHabits([...habits, newHabit]);
    setShowHabitForm(false);
    
    // Show encouragement
    showRandomEncouragement('habit_added');
  };

  // Show random encouragement message
  const showRandomEncouragement = (type) => {
    const messages = {
      habit_completed: [
        "Great job! Every small step counts. 🌟",
        "You're doing amazing! Keep it up. 💪",
        "Consistency is key! Proud of you. 🎯",
        "Small habits create big changes. Well done! 🌈",
        "You're building a better you, one habit at a time. ✨"
      ],
      habit_added: [
        "Awesome choice! This habit will serve you well. 🌱",
        "Excited for your new habit journey! 🚀",
        "Great addition to your routine! 🌟",
        "This habit will bring positive changes to your life. 💫",
        "Welcome to your new positive habit! 🌈"
      ],
      streak: [
        "Look at that streak! You're on fire! 🔥",
        "Consistency is your superpower! 💪",
        "Your dedication is inspiring! 🌟",
        "Day by day, you're building something amazing. 🏗️",
        "That streak looks beautiful on you! ✨"
      ]
    };
    
    const randomMessage = messages[type][Math.floor(Math.random() * messages[type].length)];
    setEncouragementMessage(randomMessage);
    setShowEncouragement(true);
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
      setShowEncouragement(false);
    }, 5000);
  };

  // Calculate completion percentage for today
  const getTodayCompletion = () => {
    if (habits.length === 0) return 0;
    const completed = Object.keys(todayProgress).length;
    return Math.round((completed / habits.length) * 100);
  };

  // Get habits by category
  const getHabitsByCategory = () => {
    const categories = {};
    
    habits.forEach(habit => {
      if (!categories[habit.category]) {
        categories[habit.category] = [];
      }
      categories[habit.category].push(habit);
    });
    
    return categories;
  };

  // Send gentle nudge notification
  const sendNudge = (habit) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('MindScribe Reminder', {
        body: `Gentle nudge: Time for your "${habit.name}" habit! 💫`,
        icon: '/favicon.ico'
      });
    }
    
    // Show in-app notification too
    setEncouragementMessage(`Gentle reminder: ${habit.name} 🌟`);
    setShowEncouragement(true);
    
    setTimeout(() => {
      setShowEncouragement(false);
    }, 5000);
  };

  // Request notification permission
  const requestNotificationPermission = () => {
    if ('Notification' in window) {
      Notification.requestPermission();
    }
  };

  // Format category name
  const formatCategoryName = (category) => {
    return category.charAt(0).toUpperCase() + category.slice(1);
  };

  return (
    <div className="positive-habits">
      <div className="habits-header">
        <h3><i className="fas fa-seedling"></i> Positive Habits</h3>
        <button 
          onClick={() => setShowHabitForm(!showHabitForm)}
          className="add-habit-btn"
        >
          <i className="fas fa-plus"></i> Add Habit
        </button>
      </div>

      {showEncouragement && (
        <div className="encouragement-banner">
          <i className="fas fa-sparkles"></i>
          <span>{encouragementMessage}</span>
          <button onClick={() => setShowEncouragement(false)} className="close-encouragement">
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}

      {/* Today's Progress */}
      <div className="daily-progress">
        <h4>Today's Progress</h4>
        <div className="progress-container">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${getTodayCompletion()}%` }}
            ></div>
          </div>
          <span className="progress-text">{getTodayCompletion()}% Complete</span>
        </div>
        <p className="progress-subtext">
          {getTodayCompletion() === 100 
            ? "Amazing! You've completed all your habits today! 🎉"
            : `You've completed ${Object.keys(todayProgress).length} of ${habits.length} habits today.`}
        </p>
      </div>

      {/* Habit Form */}
      {showHabitForm && (
        <div className="habit-form">
          <h4>Add New Habit</h4>
          
          <div className="form-group">
            <label>Habit Name</label>
            <input
              type="text"
              value={newHabit.name}
              onChange={(e) => setNewHabit({...newHabit, name: e.target.value})}
              placeholder="e.g., Morning meditation"
            />
          </div>
          
          <div className="form-group">
            <label>Frequency</label>
            <select
              value={newHabit.frequency}
              onChange={(e) => setNewHabit({...newHabit, frequency: e.target.value})}
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>
              <input
                type="checkbox"
                checked={newHabit.reminder}
                onChange={(e) => setNewHabit({...newHabit, reminder: e.target.checked})}
              />
              Set Reminder
            </label>
          </div>
          
          {newHabit.reminder && (
            <div className="form-group">
              <label>Reminder Time</label>
              <input
                type="time"
                value={newHabit.reminderTime}
                onChange={(e) => setNewHabit({...newHabit, reminderTime: e.target.value})}
              />
            </div>
          )}
          
          <div className="form-actions">
            <button onClick={addHabit} className="save-habit-btn">
              Save Habit
            </button>
            <button onClick={() => setShowHabitForm(false)} className="cancel-habit-btn">
              Cancel
            </button>
          </div>
          
          {/* Suggested Habits */}
          <div className="suggested-habits">
            <h5>Suggested Habits</h5>
            <div className="suggested-list">
              {suggestedHabits.map((habit, index) => (
                <div 
                  key={index} 
                  className="suggested-habit-item"
                  onClick={() => addSuggestedHabit(habit)}
                >
                  <div className="suggested-habit-content">
                    <h6>{habit.name}</h6>
                    <p>{habit.description}</p>
                  </div>
                  <button className="add-suggested-btn">
                    <i className="fas fa-plus"></i>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Habits List by Category */}
      {habits.length > 0 ? (
        <div className="habits-by-category">
          {Object.entries(getHabitsByCategory()).map(([category, categoryHabits]) => (
            <div key={category} className="habit-category">
              <h4>{formatCategoryName(category)}</h4>
              <div className="habits-list">
                {categoryHabits.map(habit => (
                  <div key={habit.id} className="habit-item">
                    <div className="habit-info">
                      <h5>{habit.name}</h5>
                      {habit.description && <p>{habit.description}</p>}
                      <div className="habit-meta">
                        <span className="habit-streak">
                          <i className="fas fa-fire"></i> {habit.streak} day streak
                          {habit.bestStreak > 0 && ` (Best: ${habit.bestStreak})`}
                        </span>
                        <span className="habit-frequency">
                          {habit.frequency}
                        </span>
                      </div>
                    </div>
                    
                    <div className="habit-actions">
                      <button 
                        onClick={() => toggleHabitCompletion(habit.id)}
                        className={`complete-btn ${todayProgress[habit.id] ? 'completed' : ''}`}
                        title={todayProgress[habit.id] ? 'Mark as incomplete' : 'Mark as complete'}
                      >
                        <i className={`fas ${todayProgress[habit.id] ? 'fa-check-circle' : 'fa-circle'}`}></i>
                      </button>
                      
                      {habit.reminder && (
                        <button 
                          onClick={() => sendNudge(habit)}
                          className="nudge-btn"
                          title="Send gentle reminder"
                        >
                          <i className="fas fa-bell"></i>
                        </button>
                      )}
                      
                      <button 
                        onClick={() => removeHabit(habit.id)}
                        className="remove-habit-btn"
                        title="Remove habit"
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-habits">
          <i className="fas fa-seedling"></i>
          <p>No habits yet. Add your first habit to start tracking!</p>
          <button 
            onClick={() => setShowHabitForm(true)}
            className="cta-button"
          >
            Create Your First Habit
          </button>
        </div>
      )}

      {/* Notification Permission */}
      {!('Notification' in window) || Notification.permission === 'default' ? (
        <div className="notification-permission">
          <p>
            <i className="fas fa-bell"></i> Enable notifications for gentle reminders about your habits.
          </p>
          <button onClick={requestNotificationPermission} className="enable-notifications-btn">
            Enable Notifications
          </button>
        </div>
      ) : null}

      {/* Habit Journaling Prompt */}
      <div className="habit-journaling">
        <h4>Habit Reflection</h4>
        <p>How are your habits serving you? What adjustments might be helpful?</p>
        <button 
          onClick={() => onAddHabitJournal()}
          className="journal-habit-btn"
        >
          <i className="fas fa-pen"></i> Journal About Habits
        </button>
      </div>
    </div>
  );
};

const App = () => {
  const [entries, setEntries] = useState(() => {
    const savedEntries = localStorage.getItem('mindscribe_entries');
    return savedEntries ? JSON.parse(savedEntries) : [
      { id: 1, title: 'A Beautiful Day', content: 'Today I went for a walk in the park. The weather was wonderful and I felt happy.', date: '2023-06-15', mood: 'Happy' },
      { id: 2, title: 'Productive Day', content: 'Finished my React project and felt accomplished. Great day overall!', date: '2023-06-14', mood: 'Excited' },
      { id: 3, title: 'Rainy Thoughts', content: 'It rained all day. I stayed indoors and read a book. It was peaceful.', date: '2023-06-13', mood: 'Neutral' }
    ];
  });
  
  const [activeEntry, setActiveEntry] = useState(entries[0]);
  const [title, setTitle] = useState(entries[0].title);
  const [content, setContent] = useState(entries[0].content);
  const [mood, setMood] = useState(entries[0].mood);
  const [tags, setTags] = useState(entries[0].tags || []);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedDate, setSelectedDate] = useState('');
  const [notification, setNotification] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawingData, setDrawingData] = useState('');
  const [showDrawingPanel, setShowDrawingPanel] = useState(false);
  const [voiceNote, setVoiceNote] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [reminderTime, setReminderTime] = useState('21:00');
  const [hasNotificationPermission, setHasNotificationPermission] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [summaryTimeframe, setSummaryTimeframe] = useState('week');
  const [showLifeSnapshot, setShowLifeSnapshot] = useState(false);
  const [showGratitudePanel, setShowGratitudePanel] = useState(false);
  const [showPromptGenerator, setShowPromptGenerator] = useState(false);
  const [showGuidedJournaling, setShowGuidedJournaling] = useState(false);
  const [showReflectionQuestions, setShowReflectionQuestions] = useState(false);
  const [showDailyAffirmations, setShowDailyAffirmations] = useState(false);
  const [showImprovementTips, setShowImprovementTips] = useState(false);
  const [showPositiveHabits, setShowPositiveHabits] = useState(false);
 
  useEffect(() => {
          const savedEntries = localStorage.getItem('mindscribe_entries');
          if (savedEntries) {
            setEntries(JSON.parse(savedEntries));
            setActiveEntry(JSON.parse(savedEntries)[0]);
          }
      
          const savedReminder = localStorage.getItem('mindscribe_reminder');
          if (savedReminder) {
            setReminderTime(savedReminder);
          }
      
          // Check notification permission
          if ('Notification' in window) {
            setHasNotificationPermission(Notification.permission === 'granted');
          }
  }, []);

  useEffect(() => {
    localStorage.setItem('mindscribe_entries', JSON.stringify(entries));
  }, [entries]);
  
  useEffect(() => {
    if (activeEntry) {
      setTitle(activeEntry.title);
      setContent(activeEntry.content);
      setMood(activeEntry.mood);
      setTags(activeEntry.tags || []);
      setDrawingData(activeEntry.drawing || '');
    }
  }, [activeEntry]);

  const requestNotificationPermission = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then(permission => {
        setHasNotificationPermission(permission === 'granted');
      });
    }
  };

  // Set up daily reminder
  const setupDailyReminder = () => {
    localStorage.setItem('mindscribe_reminder', reminderTime);
    
    // In a real app, you would set up a background task or use service workers
    // This is a simplified version
    setNotification(`Daily reminder set for ${reminderTime}`);
    setShowReminderModal(false);
  };
  
  const createNewEntry = () => {
    const newEntry = {
      id: Date.now(),
      title: 'New Entry',
      content: '',
      date: new Date().toISOString().split('T')[0],
      mood: 'Neutral'
    };
    
    setEntries([newEntry, ...entries]);
    setActiveEntry(newEntry);
    showNotification('New entry created!', 'success');
  };
  
  const saveEntry = () => {
    const updatedEntries = entries.map(entry => 
      entry.id === activeEntry.id 
        ? { ...entry, title, content, mood }
        : entry
    );
    
    setEntries(updatedEntries);
    setActiveEntry({ ...activeEntry, title, content, mood });
    showNotification('Entry saved successfully!', 'success');
  };
  
  const deleteEntry = () => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      const updatedEntries = entries.filter(entry => entry.id !== activeEntry.id);
      setEntries(updatedEntries);
      
      if (updatedEntries.length > 0) {
        setActiveEntry(updatedEntries[0]);
      } else {
        const newEntry = {
          id: Date.now(),
          title: 'New Entry',
          content: '',
          date: new Date().toISOString().split('T')[0],
          mood: 'Neutral'
        };
        setEntries([newEntry]);
        setActiveEntry(newEntry);
      }
      
      showNotification('Entry deleted', 'success');
    }
  };
  
  const showNotification = (message, type) => {
    setNotification({ message, type });
  };
  
  const closeNotification = () => {
    setNotification(null);
  };
  
  const filteredEntries = entries.filter(entry => {
    const matchesSearch = entry.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         entry.content.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filter === 'all' || entry.mood === filter;
    
    const matchesDate = !selectedDate || entry.date === selectedDate;
    
    return matchesSearch && matchesFilter && matchesDate;
  });
  
  const handleDateSelect = (date) => {
    setSelectedDate(date);
    
    // Find if there's an entry for this date
    const entryForDate = entries.find(entry => entry.date === date);
    if (entryForDate) {
      setActiveEntry(entryForDate);
    }
  };
  
  const exportData = () => {
    const dataStr = JSON.stringify(entries, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'mindscribe_entries.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showNotification('Data exported successfully!', 'success');
  };
  
  const importData = (event) => {
    const fileReader = new FileReader();
    fileReader.readAsText(event.target.files[0], "UTF-8");
    fileReader.onload = e => {
      try {
        const importedEntries = JSON.parse(e.target.result);
        setEntries(importedEntries);
        setActiveEntry(importedEntries[0]);
        showNotification('Data imported successfully!', 'success');
      } catch (error) {
        showNotification('Error importing data', 'error');
      }
    };
  };
  
  const triggerImport = () => {
    document.getElementById('import-file').click();
  };

  const startDrawing = () => {
    setIsDrawing(true);
    setShowDrawingPanel(true);
  };

  const saveDrawing = () => {
    setIsDrawing(false);
    // Drawing is automatically saved in the drawingData state
    showNotification('Drawing saved', 'success');
  };

  const cancelDrawing = () => {
    setIsDrawing(false);
    setShowDrawingPanel(false);
    setDrawingData('');
  };

  // Start voice recording
  const startRecording = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        const audioChunks = [];
        
        recorder.ondataavailable = (e) => {
          audioChunks.push(e.data);
        };
        
        recorder.onstop = () => {
          const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
          const audioUrl = URL.createObjectURL(audioBlob);
          setVoiceNote(audioUrl);
          
          // In a real app, you would save this to your database
          // For this demo, we'll just store it in state
        };
        
        recorder.start();
        setMediaRecorder(recorder);
        setIsRecording(true);
      } catch (error) {
        console.error('Error accessing microphone:', error);
        showNotification('Microphone access denied', 'error');
      }
    } else {
      showNotification('Voice recording not supported in your browser', 'error');
    }
  };

  // Stop voice recording
  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
      
      // Stop all audio tracks
      mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }
  };

  // Add a tag to the current entry
  const addTag = (tagText) => {
    if (tagText.trim() && !tags.includes(tagText.trim())) {
      const newTags = [...tags, tagText.trim()];
      setTags(newTags);
      
      // Auto-save the tags
      const updatedEntries = entries.map(entry => 
        entry.id === activeEntry.id 
          ? { ...entry, tags: newTags }
          : entry
      );
      setEntries(updatedEntries);
    }
  };

  // Remove a tag from the current entry
  const removeTag = (tagToRemove) => {
    const newTags = tags.filter(tag => tag !== tagToRemove);
    setTags(newTags);
    
    // Auto-save the tags
    const updatedEntries = entries.map(entry => 
      entry.id === activeEntry.id 
        ? { ...entry, tags: newTags }
        : entry
    );
    setEntries(updatedEntries);
  };

  const toggleSummaryView = (timeframe) => {
  setShowSummary(!showSummary);
  if (timeframe) {
    setSummaryTimeframe(timeframe);
  }
};

const addTextToEntry = (text) => {
  setContent(prevContent => prevContent + text);
};

const handlePromptSelect = (promptText) => {
  setContent(prevContent => prevContent ? `${prevContent}\n\n${promptText} ` : promptText);
  // Optional: focus on the textarea
  setTimeout(() => {
    const textarea = document.querySelector('.entry-editor');
    if (textarea) textarea.focus();
  }, 100);
};

const handleGuidedSessionContent = (content) => {
  setContent(prevContent => prevContent ? `${prevContent}\n\n${content}` : content);
  
  // Optional: focus on the textarea
  setTimeout(() => {
    const textarea = document.querySelector('.entry-editor');
    if (textarea) textarea.focus();
  }, 100);
};

const handleQuestionSelect = (question) => {
  setContent(prevContent => prevContent ? `${prevContent}\n\n## ${question}\n` : `## ${question}\n`);
  
  // Optional: focus on the textarea
  setTimeout(() => {
    const textarea = document.querySelector('.entry-editor');
    if (textarea) textarea.focus();
  }, 100);
};

const handleAddAffirmation = (affirmation) => {
  setContent(prevContent => prevContent ? `${prevContent}\n\n${affirmation}` : affirmation);
  
  // Optional: focus on the textarea
  setTimeout(() => {
    const textarea = document.querySelector('.entry-editor');
    if (textarea) textarea.focus();
  }, 100);
};

const handleAddTipToJournal = (tipText) => {
  setContent(prevContent => prevContent ? `${prevContent}\n\n## Improvement Tip\n${tipText}` : `## Improvement Tip\n${tipText}`);
  
  // Optional: focus on the textarea
  setTimeout(() => {
    const textarea = document.querySelector('.entry-editor');
    if (textarea) textarea.focus();
  }, 100);
};

const handleHabitJournaling = () => {
  const prompt = "## Habit Reflection\n\nHow are my current habits serving me?\nWhat adjustments might make them more effective?\nWhat new habits would support my goals?";
  setContent(prevContent => prevContent ? `${prevContent}\n\n${prompt}` : prompt);
  
  // Optional: focus on the textarea
  setTimeout(() => {
    const textarea = document.querySelector('.entry-editor');
    if (textarea) textarea.focus();
  }, 100);
};
  
  return (
    <ThemeProvider>
      <div className="app">
        <header className="header">
          <h1><i className="fas fa-book"></i> MindScribe</h1>
          <p>Your personal AI-powered diary</p>
          <div className="user-menu">
            <button className="user-avatar" onClick={exportData}>
              <i className="fas fa-file-export"></i>
            </button>
            <button className="user-avatar" onClick={triggerImport}>
              <i className="fas fa-file-import"></i>
            </button>
            <input 
              type="file" 
              id="import-file" 
              style={{display: 'none'}} 
              onChange={importData} 
              accept=".json" 
            />
            <div className="user-avatar">
              <i className="fas fa-user"></i>
            </div>
          </div>
          <ThemeToggle />
          <button 
              className="reflection-questions-btn"
              onClick={() => setShowReflectionQuestions(!showReflectionQuestions)}
          >
              <i className="fas fa-question-circle"></i> 
              {showReflectionQuestions ? 'Hide Questions' : 'Reflection Questions'}
          </button>
          <button 
                 className="guided-journaling-btn"
                 onClick={() => setShowGuidedJournaling(!showGuidedJournaling)}
          >
              <i className="fas fa-compass"></i> 
              {showGuidedJournaling ? 'Hide Guides' : 'Guided Journaling'}
          </button>
        </header>
        
        <div className="main-content">
          <div className="sidebar">
            <div className="search-box">
              <input 
                type="text" 
                placeholder="Search entries..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button>
                <i className="fas fa-search"></i>
              </button>
            </div>
            
            <Calendar 
              entries={entries} 
              selectedDate={selectedDate}
              onDateSelect={handleDateSelect}
            />
            
            <div className="filter-options">
              <button 
                className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              <button 
                className={`filter-btn ${filter === 'Happy' ? 'active' : ''}`}
                onClick={() => setFilter('Happy')}
              >
                😊
              </button>
              <button 
                className={`filter-btn ${filter === 'Neutral' ? 'active' : ''}`}
                onClick={() => setFilter('Neutral')}
              >
                😐
              </button>
              <button 
                className={`filter-btn ${filter === 'Sad' ? 'active' : ''}`}
                onClick={() => setFilter('Sad')}
              >
                😢
              </button>
            </div>
            
            <button className="new-entry-btn" onClick={createNewEntry}>
              <i className="fas fa-plus"></i> New Entry
            </button>

            <button className="summary-toggle" onClick={() => toggleSummaryView()}>
               <i className="fas fa-chart-pie"></i> View Summary
            </button>

            <button className="snapshot-btn" onClick={() => setShowLifeSnapshot(true)}>
                <i className="fas fa-camera"></i> Life Snapshot
            </button>
            <button 
              className="gratitude-toggle" 
              onClick={() => setShowGratitudePanel(!showGratitudePanel)}
            >
                <i className="fas fa-lightbulb"></i> 
                {showGratitudePanel ? 'Hide Insights' : 'Show Insights'}
            </button>

            
            <div className="entry-list">
              <h3>Recent Entries ({filteredEntries.length})</h3>
              {filteredEntries.map(entry => (
                <DiaryEntry 
                  key={entry.id} 
                  entry={entry} 
                  isActive={activeEntry.id === entry.id}
                  onClick={() => setActiveEntry(entry)}
                />
              ))}
            </div>
          <button 
            className="affirmations-toggle-btn"
            onClick={() => setShowDailyAffirmations(!showDailyAffirmations)}
          >
            <i className="fas fa-feather-alt"></i> 
            {showDailyAffirmations ? 'Hide Affirmations' : 'Daily Affirmations'}
          </button>
          <button 
             className="improvement-tips-btn"
             onClick={() => setShowImprovementTips(!showImprovementTips)}
          >
              <i className="fas fa-rocket"></i> 
              {showImprovementTips ? 'Hide Tips' : 'Improvement Tips'}
          </button>
          <button 
              className="habits-toggle-btn"
              onClick={() => setShowPositiveHabits(!showPositiveHabits)}
          >
              <i className="fas fa-seedling"></i> 
              {showPositiveHabits ? 'Hide Habits' : 'Positive Habits'}
          </button>
          </div>
          
          <div className="editor-container">
            <div className="editor-header">
              <input
                type="text"
                className="entry-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Entry Title"
              />
              <button className="toolbar-btn" onClick={deleteEntry} title="Delete entry">
                <i className="fas fa-trash"></i>
              </button>
            </div>
            
            <div className="editor-toolbar">
              <button className="toolbar-btn"><i className="fas fa-bold"></i></button>
              <button className="toolbar-btn"><i className="fas fa-italic"></i></button>
              <button className="toolbar-btn"><i className="fas fa-list-ul"></i></button>
              <button className="toolbar-btn"><i className="fas fa-image"></i></button>
              <button className="toolbar-btn"><i className="fas fa-link"></i></button>
              <button className="toolbar-btn"><i className="fas fa-undo"></i></button>
              <button className="toolbar-btn"><i className="fas fa-redo"></i></button>
              <button className="toolbar-btn" onClick={startDrawing}><i className="fas fa-paint-brush"></i></button>
              <button className="toolbar-btn" onClick={isRecording ? stopRecording : startRecording}>
                <i className={`fas ${isRecording ? 'fa-stop-circle' : 'fa-microphone'}`}></i>
              </button>
              <button 
                className="toolbar-btn" 
                onClick={() => setShowPromptGenerator(!showPromptGenerator)}
                title="Writing prompts"
              > 
               <i className="fas fa-lightbulb">I'm stuck</i>
              </button>
            </div>

            {voiceNote && (
            <div className="voice-note-player">
              <audio controls src={voiceNote}></audio>
              <button onClick={() => setVoiceNote(null)} className="remove-voice">
                <i className="fas fa-times"></i>
              </button>
            </div>
          )}
          
          {showDrawingPanel && (
            <div className="drawing-panel">
              <div className="drawing-header">
                <h3>Draw something</h3>
                <div>
                  <button onClick={saveDrawing} className="toolbar-btn">Save</button>
                  <button onClick={cancelDrawing} className="toolbar-btn">Cancel</button>
                </div>
              </div>
              <div className="drawing-canvas">
                {/* Simple drawing canvas would go here */}
                <p>Drawing functionality would be implemented here</p>
              </div>
            </div>
          )}
            
            <textarea
              className="entry-editor"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your thoughts here..."
            />

            <div className="tags-container">
            <div className="tags-input">
              <input
                type="text"
                placeholder="Add a tag..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.target.value.trim()) {
                    addTag(e.target.value);
                    e.target.value = '';
                  }
                }}
              />
              <button onClick={() => {
                const input = document.querySelector('.tags-input input');
                if (input.value.trim()) {
                  addTag(input.value);
                  input.value = '';
                }
              }}>Add</button>
            </div>
            <div className="tags-list">
              {tags.map(tag => (
                <span key={tag} className="tag">
                  {tag}
                  <button onClick={() => removeTag(tag)}>×</button>
                </span>
              ))}
            </div>
          </div>
            
            <div className="editor-footer">
              <MoodSelector 
                selectedMood={mood} 
                onMoodChange={setMood} 
              />
              
              <button className="save-btn" onClick={saveEntry}>
                <i className="fas fa-save"></i> Save Entry
              </button>
            </div>
          </div>
          
          <AIPanel content={content} />
        </div>
        
        {notification && (
          <Notification 
            message={notification.message} 
            type={notification.type} 
            onClose={closeNotification} 
          />
        )}
        {showReminderModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Set Daily Reminder</h3>
            <p>Get reminded to write in your journal every day</p>
            
            <div className="reminder-time">
              <label>Remind me at:</label>
              <input 
                type="time" 
                value={reminderTime} 
                onChange={(e) => setReminderTime(e.target.value)} 
              />
            </div>
            
            {!hasNotificationPermission && (
              <div className="notification-permission">
                <p>You need to enable notifications for this feature</p>
                <button onClick={requestNotificationPermission}>
                  Enable Notifications
                </button>
              </div>
            )}
            
            <div className="modal-actions">
              <button onClick={() => setShowReminderModal(false)}>Cancel</button>
              <button onClick={setupDailyReminder} disabled={!hasNotificationPermission}>
                Set Reminder
              </button>
            </div>
          </div>
        </div>
      )}
      {showSummary && (
        <div className="modal-overlay">
          <div className="modal summary-modal">
            <div className="modal-header">
              <h2>Journal Summary</h2>
                <button onClick={() => setShowSummary(false)} className="close-btn">
                  <i className="fas fa-times"></i>
                </button>
            </div>
            <SummaryPanel entries={entries} timeframe={summaryTimeframe} />
          </div>
        </div>
      )}
      {showLifeSnapshot && (
          <div className="modal-overlay">
            <div className="modal snapshot-modal">
              <div className="modal-header">
                  <h2>Monthly Life Snapshot</h2>
                    <button onClick={() => setShowLifeSnapshot(false)} className="close-btn">
                       <i className="fas fa-times"></i>
                    </button>
              </div>
            <LifeSnapshot entries={entries} />
          </div>
        </div>
      )}
        {showGratitudePanel && (
          <div className="modal-overlay">
            <div className="modal snapshot-modal">
              <div className="modal-header">
                  <h2>Monthly Gratitude Panel</h2>
                    <button onClick={() => setShowGratitudePanel(false)} className="close-btn">
                       <i className="fas fa-times"></i>
                    </button>
              </div>
          
          <GratitudeAndLearnings 
            entries={entries} 
            onAddToEntry={addTextToEntry}
          />
          </div>
        </div>
        )}
        {showPromptGenerator && (
          <div className="modal-overlay">
            <div className="modal snapshot-modal">
              <div className="modal-header">
                  <h2>AI Prompt Generator</h2>
                    <button onClick={() => setShowPromptGenerator(false)} className="close-btn">
                       <i className="fas fa-times"></i>
                    </button>
              </div>
            <AIPromptGenerator 
              onPromptSelect={handlePromptSelect}
              mood={mood}
              lastEntryDate={entries.length > 0 ? entries[0].date : null}
            />
            </div>
            </div>
        )}
        {showGuidedJournaling && (
             <div className="modal-overlay">
                <div className="modal snapshot-modal">
                  <div className="modal-header">
                     <h2>Guide Journals</h2>
                    <button onClick={() => setShowGuidedJournaling(false)} className="close-btn">
                       <i className="fas fa-times"></i>
                    </button>
                  </div>
              <GuidedJournaling 
                onStartGuidedSession={handleGuidedSessionContent}
                activeEntry={activeEntry}
              />
             </div>
           </div>
        )}
        {showReflectionQuestions && (
            <div className="modal-overlay">
                <div className="modal snapshot-modal">
                  <div className="modal-header">
                     <h2>Questions & Reflection</h2>
                    <button onClick={() => setShowReflectionQuestions(false)} className="close-btn">
                       <i className="fas fa-times"></i>
                    </button>
                  </div>
                <ReflectionQuestions 
                  entries={entries}
                  activeEntry={activeEntry}
                  onQuestionSelect={handleQuestionSelect}
               />
            </div>
           </div>
        )}
        {showDailyAffirmations && (
          <div className="modal-overlay">
                <div className="modal snapshot-modal">
                  <div className="modal-header">
                     <h2>Daily Affirmations</h2>
                    <button onClick={() => setShowDailyAffirmations(false)} className="close-btn">
                       <i className="fas fa-times"></i>
                    </button>
                  </div>
              <DailyAffirmations 
                 entries={entries}
                 mood={mood}
                 onAddAffirmation={handleAddAffirmation}
              />
              </div>
           </div>
        )}
       {showImprovementTips && (
            <div className="modal-overlay">
                <div className="modal snapshot-modal">
                  <div className="modal-header">
                     <h2>Self Improvement Tips</h2>
                    <button onClick={() => setShowImprovementTips(false)} className="close-btn">
                       <i className="fas fa-times"></i>
                    </button>
                  </div>
            <SelfImprovementTips 
                entries={entries}
                onAddTipToJournal={handleAddTipToJournal}
           />
           </div>
           </div>
      )}
     {showPositiveHabits && (
       <div className="modal-overlay">
                <div className="modal snapshot-modal">
                  <div className="modal-header">
                     <h2>Positive Habits Tips</h2>
                    <button onClick={() => setShowPositiveHabits(false)} className="close-btn">
                       <i className="fas fa-times"></i>
                    </button>
                  </div>
                    <PositiveHabits 
                        entries={entries}
                        onAddHabitJournal={handleHabitJournaling}
                    />
            </div>
           </div>
     )}
      </div>
    </ThemeProvider>
  );
};

export default App;


