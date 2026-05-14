const queueState = require('./queueState');

module.exports = function resetQueues() {
    try {
        queueState.reset();
        console.log('✅ Queue cache reset complete');
    } catch (err) {
        console.error('Queue reset failed:', err);
    }
};