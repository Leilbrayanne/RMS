import json
import logging
import pika

logger = logging.getLogger("rems.broker")

def emit_event(routing_key: str, payload: dict) -> bool:
    """
    Publishes an asynchronous domain event to the RabbitMQ broker.
    If the RabbitMQ server is unreachable (typical in isolated development environments),
    it gracefully falls back to logging the event details, preventing runtime crashes.
    """
    try:
        # Attempt to establish blocking connection to local RabbitMQ
        connection = pika.BlockingConnection(
            pika.ConnectionParameters(
                host="localhost", 
                connection_attempts=1, 
                retry_delay=1
            )
        )
        channel = connection.channel()
        
        # Declare standard topic exchange for REMS events
        channel.exchange_declare(exchange="rems_events", exchange_type="topic", durable=True)
        
        # Publish persistent JSON payload
        message_body = json.dumps(payload, default=str)
        channel.basic_publish(
            exchange="rems_events",
            routing_key=routing_key,
            body=message_body,
            properties=pika.BasicProperties(
                delivery_mode=2,  # Persistent delivery
                content_type="application/json"
            )
        )
        connection.close()
        logger.info(f"[RabbitMQ Broker] Emitted Event '{routing_key}' successfully.")
        print(f"[RabbitMQ Broker] Published Event '{routing_key}' to exchange.")
        return True
    except Exception as e:
        # Graceful fallback logging when broker is offline
        message_body = json.dumps(payload, default=str)
        logger.warning(f"[Mock Broker] Connection to RabbitMQ failed. Logged event '{routing_key}': {message_body}")
        print(f"[Mock Broker] Connection offline. Logged event '{routing_key}': {message_body}")
        return False
