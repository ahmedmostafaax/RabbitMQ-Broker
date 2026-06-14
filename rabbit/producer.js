import * as amqp from '@onify/fake-amqplib'
import config from './config.js'

class Producer {
    channel;

    async createChannel() {
        const connection = await amqp.connect(config.rabbitMQ.url)
        this.channel = await connection.createChannel()
    }

    async publicMessage(routingKey, message) {
        if (!this.channel) {
            await this.createChannel()
        }

        const exchangeName = config.rabbitMQ.exchange
        await this.channel.assertExchange(exchangeName, "direct")

        const logDetails = {
            logType: routingKey,
            message: message,
            dateTime: new Date()
        }

        this.channel.publish(exchangeName,
            routingKey,
            Buffer.from(JSON.stringify(logDetails))
        )
        console.log(`✅ Log sent: ${message} to ${exchangeName}`)
    }
}

export { Producer }