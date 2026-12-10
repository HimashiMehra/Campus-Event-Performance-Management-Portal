const Event = require('../models/Event');
const Session = require('../models/Session');
const ChatInteraction = require('../models/ChatInteraction');

const buildFallbackReply = (queryLower, events, sessions) => {
  if (queryLower.includes('hello') || queryLower.includes('hi') || queryLower.includes('hey')) {
    return 'Hello! Welcome to the Campus Event & Performance Portal. Ask me about upcoming conferences, cultural fests, event sessions, venues, or how to register / apply as a performer!';
  }

  if (queryLower.includes('session') || queryLower.includes('schedule') || queryLower.includes('agenda') || queryLower.includes('speaker') || queryLower.includes('time')) {
    if (sessions.length === 0) {
      return 'No specific session slots are scheduled yet. Open any event card on the home page to check updates.';
    }
    const lines = sessions.slice(0, 6).map(
      (s) => `• **${s.title}** by ${s.speakerName} (${s.startTime} - ${s.endTime}${s.location ? `, ${s.location}` : ''})`
    );
    return `Here are upcoming event sessions & schedules:\n\n${lines.join('\n')}`;
  }

  if (queryLower.includes('event') || queryLower.includes('upcoming') || queryLower.includes('show') || queryLower.includes('fest') || queryLower.includes('conference')) {
    if (events.length === 0) {
      return 'Currently, there are no scheduled events in the system. Check back soon or contact the event admin!';
    }
    const eventLines = events.map(
      (e) => `• **${e.title}** (${e.type.toUpperCase()}) — Venue: ${e.venue}, Date: ${new Date(e.startTime).toLocaleDateString()}`
    ).join('\n');
    return `Here are the upcoming campus events:\n\n${eventLines}\n\nClick any event on the home page to view its agenda, register, or apply as a performer!`;
  }

  if (queryLower.includes('register') || queryLower.includes('attend') || queryLower.includes('ticket')) {
    return 'To register for an event:\n1. Log in to your Student account.\n2. Open the Event details page.\n3. Click "Register Attendance".\n4. Your confirmation and ticket code will appear in your Student Dashboard!';
  }

  if (queryLower.includes('perform') || queryLower.includes('singer') || queryLower.includes('dancer') || queryLower.includes('audition') || queryLower.includes('stage')) {
    return 'Want to perform at a Cultural Fest?\n1. Sign in as a Student.\n2. Open any Cultural Event details page.\n3. Click "Apply as Performer" and submit your act title, category, slot duration, and technical requirements.\n4. Track approval status in your Student Dashboard!';
  }

  if (queryLower.includes('admin') || queryLower.includes('create event')) {
    return 'Admins can create events, schedule agenda sessions, view attendees, and approve/reject performer applications from the **Admin Dashboard**.';
  }

  const matchedEvent = events.find(
    (e) =>
      e.title.toLowerCase().includes(queryLower) ||
      e.type.toLowerCase().includes(queryLower) ||
      e.venue.toLowerCase().includes(queryLower) ||
      (e.description && e.description.toLowerCase().includes(queryLower))
  );

  if (matchedEvent) {
    return `Details for **${matchedEvent.title}**:\n• Category: ${matchedEvent.type.toUpperCase()}\n• Venue: ${matchedEvent.venue}\n• Start: ${new Date(matchedEvent.startTime).toLocaleString()}\n• Overview: ${matchedEvent.description}`;
  }

  return 'I am your Campus Event Assistant! Try asking "What are the upcoming events?", "Show session schedules", "How do I register?", or "How do I apply as a performer?"';
};

// @desc    Process user chat query about campus events
// @route   POST /api/chat
// @access  Public (Optional User Auth)
const handleChatQuery = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide a valid text message query'
      });
    }

    const queryLower = message.toLowerCase().trim();

    // Fetch upcoming events and sessions from database for live context
    const [events, sessions] = await Promise.all([
      Event.find().sort({ startTime: 1 }).limit(10),
      Session.find().sort({ startTime: 1 }).limit(15)
    ]);

    let reply = '';

    // Use OpenAI if a real API key is configured, otherwise fall back cleanly to DB-backed responder
    const apiKey = process.env.OPENAI_API_KEY;
    const hasRealKey = apiKey && apiKey !== 'your_openai_api_key_here' && apiKey.startsWith('sk-');

    if (hasRealKey) {
      try {
        const contextSummary = events
          .map((e) => `${e.title} (${e.type}) at ${e.venue} on ${new Date(e.startTime).toLocaleString()}: ${e.description}`)
          .join('\n');

        const aiRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content: `You are the Campus Event & Performance Portal assistant. Answer concisely using these live campus events:\n${contextSummary || 'No events currently scheduled.'}`
              },
              { role: 'user', content: message.trim() }
            ],
            max_tokens: 250
          })
        });

        if (aiRes.ok) {
          const aiData = await aiRes.json();
          reply = aiData.choices?.[0]?.message?.content?.trim() || '';
        }
      } catch (llmError) {
        console.warn('LLM fallback triggered:', llmError.message);
      }
    }

    if (!reply) {
      reply = buildFallbackReply(queryLower, events, sessions);
    }

    // Save interaction to DB
    const userId = req.user ? (req.user.id || req.user._id) : null;
    await ChatInteraction.create({
      user: userId,
      queryText: message,
      responseSummary: reply
    });

    return res.status(200).json({
      status: 'success',
      reply,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Chat Error:', error.message);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Internal Server Error'
    });
  }
};

module.exports = {
  handleChatQuery
};
