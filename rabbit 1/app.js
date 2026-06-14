import EventEmitter from 'events'

// Create a message broker simulator
class MessageBroker extends EventEmitter {
    constructor() {
        super()
        this.queues = new Map()
        this.exchanges = new Map()
    }

    // Simplified queue system
    async assertQueue(queueName) {
        if (!this.queues.has(queueName)) {
            this.queues.set(queueName, [])
        }
        return { queue: queueName }
    }

    async assertExchange(exchangeName, type) {
        if (!this.exchanges.has(exchangeName)) {
            this.exchanges.set(exchangeName, { type, bindings: new Map() })
        }
    }

    async bindQueue(queueName, exchangeName, routingKey) {
        const exchange = this.exchanges.get(exchangeName)
        if (exchange) {
            if (!exchange.bindings.has(routingKey)) {
                exchange.bindings.set(routingKey, [])
            }
            exchange.bindings.get(routingKey).push(queueName)
        }
    }

    async publish(exchangeName, routingKey, message) {
        const exchange = this.exchanges.get(exchangeName)
        if (exchange) {
            const queues = exchange.bindings.get(routingKey) || []
            queues.forEach(queueName => {
                const queue = this.queues.get(queueName)
                if (queue) {
                    queue.push(JSON.parse(message.toString()))
                    this.emit('message', queueName)
                }
            })
        }
    }

    async consume(queueName, callback) {
        const queue = this.queues.get(queueName)
        if (queue) {
            // Check for messages every second
            const interval = setInterval(() => {
                if (queue.length > 0) {
                    const content = queue.shift()
                    callback({ content: Buffer.from(JSON.stringify(content)) })
                }
            }, 1000)
            
            return { cancel: () => clearInterval(interval) }
        }
    }
}

// Create broker instance
const broker = new MessageBroker()

async function consumeMessage() {
    try {
        // Setup exchange
        await broker.assertExchange('logExchange', 'direct')
        
        // Setup queue
        await broker.assertQueue('InfoQueue')
        
        // Bind queue to exchange
        await broker.bindQueue('InfoQueue', 'logExchange', 'Info')
        
        console.log('✅ Waiting for messages on InfoQueue...')
        
        // Consume messages
        await broker.consume('InfoQueue', (msg) => {
            const data = JSON.parse(msg.content.toString())
            console.log('📨 Received:', data)
        })
        
    } catch (error) {
        console.error('Error:', error.message)
    }
}

// Function to send a test message
async function sendTestMessage() {
    const testMessage = {
        logType: 'Info',
        message: 'Hello from test!',
        dateTime: new Date()
    }
    
    await broker.publish('logExchange', 'Info', Buffer.from(JSON.stringify(testMessage)))
    console.log('✅ Test message sent:', testMessage)
}

// Start the consumer
consumeMessage()

// Send a test message after 2 seconds
setTimeout(() => {
    sendTestMessage()
}, 2000)

// Keep the process running
console.log('Message broker is running. Press Ctrl+C to exit.')