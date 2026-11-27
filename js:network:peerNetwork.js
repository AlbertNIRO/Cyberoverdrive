export class PeerNetwork {
  constructor() {
    this.peer = null;
    this.connections = [];
    this.onData = null;
  }

  host(onOpen, onStatus) {
    this.cleanup();
    const shortId = 'ORB-' + Math.random().toString(36).substring(2, 6).toUpperCase();
    this.peer = new Peer(shortId);

    this.peer.on('open', (id) => {
      onStatus(`Raum aktiv! Code: ${id}`);
      onOpen(id);
    });

    this.peer.on('connection', (conn) => {
      this.connections.push(conn);
      conn.on('data', (data) => this.onData && this.onData(data, conn.peer));
    });

    this.peer.on('error', (err) => onStatus(`Netzwerkfehler: ${err.type}`));
  }

  join(roomId, onConnected, onStatus) {
    this.cleanup();
    this.peer = new Peer();

    this.peer.on('open', () => {
      const conn = this.peer.connect(roomId.trim().toUpperCase());
      conn.on('open', () => {
        this.connections.push(conn);
        onStatus('Verbunden!');
        onConnected(roomId.trim().toUpperCase());
      });
      conn.on('data', (data) => this.onData && this.onData(data, conn.peer));
    });

    this.peer.on('error', (err) => onStatus(`Beitritt fehlgeschlagen: ${err.type}`));
  }

  broadcast(payload) {
    for (const c of this.connections) {
      if (c.open) c.send(payload);
    }
  }

  cleanup() {
    this.connections.forEach(c => c.close());
    this.connections = [];
    if (this.peer) this.peer.destroy();
    this.peer = null;
  }
}