// Event bus interface. Async events (audit, notifications, analytics,
// anti-cheat signals) flow through here using the outbox pattern:
// the event is written in the same Postgres transaction as the change,
// then a relay publishes it. That is the design; this file is only the
// interface plus a noop implementation for local development.
export class NoopEventBus {
    async publish(event) {
        console.log(JSON.stringify({ level: "debug", msg: "event (noop bus)", type: event.type, aggregateId: event.aggregateId }));
    }
}
//# sourceMappingURL=events.js.map