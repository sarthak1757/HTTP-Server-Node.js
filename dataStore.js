let store = {};
let idCounter = 1;

module.exports = {
  add(data) {
    const id = idCounter++;
    store[id] = { id, ...data };
    return id;
  },

  getAll() {
    return store;
  },

  get(id) {
    return store[id];
  }
};