var cache = require('memory-cache');

class ChatSocket {
    constructor(io) {
        this.io = io;
        this.init();
    }

    init() {
        this.io.on('connect', (socket) => {
            this.onConnect(socket);
        });
    }

    onConnect(socket) {
        socket.on('disconnect', () => this.onDisconnect(socket));
        socket.on('chat message', (data) => this.onChatMessage(socket, data));
        socket.on('adduser', (data) => this.onAddUser(socket, data));
    }

    getUserList() {
        var userList = cache.get('userlist');
        if (!userList) {
            userList = {};
            cache.put('userlist', userList);
        }
        return userList;
    }

    onDisconnect(socket) {
        var userList = this.getUserList();
        for (var username in userList) {
            var index = userList[username].indexOf(socket.id);
            if (index !== -1) {
                userList[username].splice(index, 1);
                if (userList[username].length === 0) {
                    delete userList[username];
                }
                break;
            }
        }
    }

    onChatMessage(socket, data) {
        var userList = this.getUserList();
        var allSocketIds = Object.values(userList).flat();
        this.io.to(allSocketIds).emit('chat message', data);
    }

    onAddUser(socket, username) {
    var userList = this.getUserList();
    
    if (!userList[username]) {
        userList[username] = [socket.id];
    } else {
        if (!userList[username].includes(socket.id)) {
            userList[username].push(socket.id);
        }
    }

    console.clear();
    console.log("=== Danh sách người dùng online ===");
    for (var user in userList) {
        console.log(`${user}: ${userList[user].join(', ')}`);
    }
  }
}

module.exports = ChatSocket;