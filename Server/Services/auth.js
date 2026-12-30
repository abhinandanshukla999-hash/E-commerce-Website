const map = new Map();

function setUser(id, user) {
  map.set(id, {
    _id: user._id ? user._id.toString() : String(user),
  });
}

function getUser(id) {
  return id ? map.get(id) || null : null;
}

function deleteSession(id) {
  if (id) map.delete(id);
}

module.exports = { setUser, getUser, deleteSession };
