const activeQueues = new Map();

module.exports = {
    activeQueues,

    isOpen(gamemode) {
        return activeQueues.has(gamemode);
    },

    open(gamemode, channelId) {
        activeQueues.set(gamemode, {
            channelId,
            openedAt: Date.now()
        });
    },

    close(gamemode) {
        activeQueues.delete(gamemode);
    },

    reset() {
        activeQueues.clear();
    }
};