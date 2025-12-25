import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json()

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Invalid message' },
        { status: 400 }
      )
    }

    // Generate AI response
    const response = await generateAIResponse(message)

    return NextResponse.json({ response })
  } catch (error) {
    console.error('Error in chat API:', error)
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    )
  }
}

async function generateAIResponse(question: string): Promise<string> {
  const lowerQuestion = question.toLowerCase()

  // Greetings
  if (lowerQuestion.match(/\b(hi|hello|hey|greetings)\b/)) {
    return "Hello! I'm your AI assistant. How can I help you today?"
  }

  // How are you
  if (lowerQuestion.match(/how are you|how's it going/)) {
    return "I'm functioning perfectly! Thank you for asking. How can I assist you?"
  }

  // Name
  if (lowerQuestion.match(/what('s| is) your name|who are you/)) {
    return "I'm your personal AI voice assistant, designed to answer your questions and help you with various tasks."
  }

  // Time
  if (lowerQuestion.match(/what('s| is) the time|current time/)) {
    const time = new Date().toLocaleTimeString()
    return `The current time is ${time}.`
  }

  // Date
  if (lowerQuestion.match(/what('s| is) the date|today('s| is) date/)) {
    const date = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
    return `Today is ${date}.`
  }

  // Math operations
  const mathMatch = lowerQuestion.match(/what('s| is) (\d+) (\+|\-|\*|\/|plus|minus|times|divided by) (\d+)/)
  if (mathMatch) {
    const num1 = parseInt(mathMatch[2])
    const operator = mathMatch[3]
    const num2 = parseInt(mathMatch[4])
    let result = 0
    let opSymbol = operator

    switch(operator) {
      case '+':
      case 'plus':
        result = num1 + num2
        opSymbol = 'plus'
        break
      case '-':
      case 'minus':
        result = num1 - num2
        opSymbol = 'minus'
        break
      case '*':
      case 'times':
        result = num1 * num2
        opSymbol = 'times'
        break
      case '/':
      case 'divided by':
        result = num1 / num2
        opSymbol = 'divided by'
        break
    }

    return `${num1} ${opSymbol} ${num2} equals ${result}.`
  }

  // Weather (simulated)
  if (lowerQuestion.match(/weather|temperature/)) {
    return "I don't have access to real-time weather data, but I can help you with other questions. Try asking me about math, general knowledge, or using other features!"
  }

  // Help
  if (lowerQuestion.match(/what can you do|help|capabilities/)) {
    return "I can help you with: answering general questions, performing calculations, telling you the time and date, having conversations, and much more! Just ask me anything."
  }

  // Jokes
  if (lowerQuestion.match(/tell (me )?a joke|make me laugh/)) {
    const jokes = [
      "Why don't scientists trust atoms? Because they make up everything!",
      "Why did the scarecrow win an award? Because he was outstanding in his field!",
      "What do you call a fake noodle? An impasta!",
      "Why did the bicycle fall over? Because it was two tired!",
      "What do you call a bear with no teeth? A gummy bear!"
    ]
    return jokes[Math.floor(Math.random() * jokes.length)]
  }

  // Facts
  if (lowerQuestion.match(/tell (me )?a fact|interesting fact/)) {
    const facts = [
      "The Earth is about 4.5 billion years old.",
      "Honey never spoils. Archaeologists have found 3000-year-old honey in Egyptian tombs that was still edible!",
      "The human brain contains approximately 86 billion neurons.",
      "Octopuses have three hearts and blue blood.",
      "A day on Venus is longer than its year!"
    ]
    return facts[Math.floor(Math.random() * facts.length)]
  }

  // Bye
  if (lowerQuestion.match(/bye|goodbye|see you|talk to you later/)) {
    return "Goodbye! Feel free to come back anytime you need assistance. Have a great day!"
  }

  // Thank you
  if (lowerQuestion.match(/thank you|thanks|appreciate/)) {
    return "You're very welcome! I'm always here to help if you need anything else."
  }

  // General knowledge responses
  if (lowerQuestion.includes('capital')) {
    return "I can help with capitals! For example, Paris is the capital of France, London is the capital of the UK, and Washington D.C. is the capital of the USA."
  }

  if (lowerQuestion.includes('programming') || lowerQuestion.includes('coding')) {
    return "Programming is the process of creating instructions for computers. Popular languages include Python, JavaScript, Java, and C++. Each has its own strengths!"
  }

  if (lowerQuestion.includes('ai') || lowerQuestion.includes('artificial intelligence')) {
    return "AI is technology that enables machines to perform tasks that typically require human intelligence, like understanding language, recognizing patterns, and making decisions."
  }

  // Default response
  return "That's an interesting question! While I have knowledge about many topics, I might not have a specific answer for that. Feel free to ask me about math, general facts, the time, or tell me to tell you a joke!"
}
