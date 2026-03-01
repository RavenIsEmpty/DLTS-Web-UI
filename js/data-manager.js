/**
 * DataManager.js
 * Handles persistence using localStorage for DLTS Cambodia
 */

class DataManager {
    constructor() {
        this.SHIPMENTS_KEY = 'dlts_shipments';
        this.USERS_KEY = 'dlts_users';
        this.BRANCHES_KEY = 'dlts_branches';
        this.init();
    }

    init() {
        if (!localStorage.getItem(this.SHIPMENTS_KEY)) {
            const initialShipments = [
                {
                    id: 'KH-2093864-AB2',
                    itemId: '0098',
                    sender: '00987654',
                    receiver: '08987654',
                    itemName: 'Clothes',
                    itemType: 'Parcel',
                    fee: '1.5',
                    serviceType: 'Normal',
                    date: '2025-12-12',
                    time: '08:00 AM',
                    destination: 'Siem Reap - PP',
                    status: 'On route'
                },
                {
                    id: 'KH-2093865-CD3',
                    itemId: '0099',
                    sender: '01234567',
                    receiver: '09876543',
                    itemName: 'Electronics',
                    itemType: 'Parcel',
                    fee: '3.0',
                    serviceType: 'Express',
                    date: '2025-12-12',
                    time: '10:30 AM',
                    destination: 'Battambang - PP',
                    status: 'In Transit'
                }
            ];
            localStorage.setItem(this.SHIPMENTS_KEY, JSON.stringify(initialShipments));
        }

        let users = [];
        const usersJson = localStorage.getItem(this.USERS_KEY);
        if (usersJson) {
            users = JSON.parse(usersJson);
        }

        const adminEmail = 'koemsor@dlts';
        const adminIndex = users.findIndex(u => u.email === adminEmail);

        if (adminIndex === -1) {
            users.push({ id: 'ADM-001', name: 'SAY Koemsor', role: 'Admin', branch: 'Main Office', phone: '012345678', email: adminEmail, password: '123', status: 'Active' });
        } else if (!users[adminIndex].password) {
            users[adminIndex].password = '123';
        }

        // Ensure at least one other user exists for testing
        if (!users.some(u => u.email === 'kakda@dlts.com')) {
            users.push({ id: 'STF-001', name: 'Sok Kakda', role: 'Driver', branch: 'Phnom Penh Main', phone: '012345678', email: 'kakda@dlts.com', password: 'password123', status: 'Active' });
        }

        localStorage.setItem(this.USERS_KEY, JSON.stringify(users));

        if (!localStorage.getItem(this.BRANCHES_KEY)) {
            const initialBranches = [
                { code: 'TK001', type: 'Origin', name: 'Touk kork', phone: '096 381 4319', idNo: '09876543', status: 'Active', address: 'Toek thla district, Phnom Penh' },
                { code: 'SK002', type: 'Transit', name: 'Toek Tla', phone: '096 381 4319', idNo: '09876543', status: 'Active', address: 'Toek thla district, Phnom Penh' }
            ];
            localStorage.setItem(this.BRANCHES_KEY, JSON.stringify(initialBranches));
        }
    }

    // Auth
    login(email, password) {
        console.log('Login attempt:', email);
        const users = this.getUsers();
        console.log('Users found:', users.length);

        const user = users.find(u => {
            const match = u.email.trim() === email.trim() && String(u.password).trim() === String(password).trim();
            if (match) console.log('Match found for:', u.name);
            return match;
        });

        if (user) {
            sessionStorage.setItem('dlts_current_user', JSON.stringify(user));
            return { success: true, user };
        }

        console.warn('Login failed for:', email);
        return { success: false, message: 'Invalid email or password' };
    }

    logout() {
        sessionStorage.removeItem('dlts_current_user');
        window.location.href = 'login.html';
    }

    getCurrentUser() {
        const userJson = sessionStorage.getItem('dlts_current_user');
        return userJson ? JSON.parse(userJson) : null;
    }

    isAuthenticated() {
        return this.getCurrentUser() !== null;
    }

    // Shipments
    getShipments() {
        return JSON.parse(localStorage.getItem(this.SHIPMENTS_KEY)) || [];
    }

    addShipment(shipment) {
        const shipments = this.getShipments();
        shipments.unshift(shipment);
        localStorage.setItem(this.SHIPMENTS_KEY, JSON.stringify(shipments));
        return shipment;
    }

    deleteShipment(id) {
        let shipments = this.getShipments();
        shipments = shipments.filter(s => s.id !== id);
        localStorage.setItem(this.SHIPMENTS_KEY, JSON.stringify(shipments));
    }

    updateShipment(id, updatedData) {
        let shipments = this.getShipments();
        const index = shipments.findIndex(s => s.id === id);
        if (index !== -1) {
            shipments[index] = { ...shipments[index], ...updatedData };
            localStorage.setItem(this.SHIPMENTS_KEY, JSON.stringify(shipments));
        }
    }

    // Dashboard Stats
    getStats() {
        const shipments = this.getShipments();
        return {
            total: shipments.length,
            onRoute: shipments.filter(s => s.status === 'On route').length,
            inTransit: shipments.filter(s => s.status === 'In Transit').length,
            delivered: shipments.filter(s => s.status === 'Delivered').length,
            cancelled: shipments.filter(s => s.status === 'Cancel').length
        };
    }

    // Users
    getUsers() {
        return JSON.parse(localStorage.getItem(this.USERS_KEY)) || [];
    }

    addUser(user) {
        const users = this.getUsers();
        users.unshift(user);
        localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
        return user;
    }

    updateUser(id, updatedData) {
        let users = this.getUsers();
        const index = users.findIndex(u => u.id === id);
        if (index !== -1) {
            users[index] = { ...users[index], ...updatedData };
            localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
        }
    }

    getUserById(id) {
        return this.getUsers().find(u => u.id === id);
    }

    // Branches
    getBranches() {
        return JSON.parse(localStorage.getItem(this.BRANCHES_KEY)) || [];
    }

    addBranch(branch) {
        const branches = this.getBranches();
        branches.unshift(branch);
        localStorage.setItem(this.BRANCHES_KEY, JSON.stringify(branches));
        return branch;
    }

    updateBranch(code, updatedData) {
        let branches = this.getBranches();
        const index = branches.findIndex(b => b.code === code);
        if (index !== -1) {
            branches[index] = { ...branches[index], ...updatedData };
            localStorage.setItem(this.BRANCHES_KEY, JSON.stringify(branches));
        }
    }

    getBranchByCode(code) {
        return this.getBranches().find(b => b.code === code);
    }
}

const dataManager = new DataManager();
window.dataManager = dataManager;
