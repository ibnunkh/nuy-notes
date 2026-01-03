import { create } from "zustand";
import { persist } from "zustand/middleware";

const useStore = create(
  persist(
    (set, get) => ({
      isLoggedIn: false,
      currentUser: null,
      users: [],

      todos: [],
      filter: 'all',

      register: (userData) => {
        const { users } = get();

        if (users.find(user => user.email === userData.email)) {
          throw new Error('Email sudah terdaftar');
        }

        if (userData.password.length < 6) {
          throw new Error('Password minimal 6 karakter');
        }

        const newUser = {
          id: Date.now(),
          name: userData.name,
          email: userData.email,
          password: userData.password,
        };

        set({ users: [...users, newUser] });
        return { success: true, message: 'Register berhasil!' };
      },

      login: (email, password) => {
        const { users, todos } = get();
        const user = users.find(
          user => user.email === email && user.password === password
        );

        if (!user) {
          throw new Error('Email atau password salah');
        }

        const userTodos = todos.filter(todo => todo.userId === user.id);

        set({
          isLoggedIn: true,
          currentUser: user,
          todos: userTodos
        });

        return { success: true };
      },

      logout: () => {
        set({
          isLoggedIn: false,
          currentUser: null,
          todos: [],
          filter: 'all'
        });
      },
      
      addTodo: (text) => {
        const { todos, currentUser } = get();

        if (!text.trim()) return;

        const newTodo = {
          id: Date.now(),
          userId: currentUser.id,
          text: text.trim(),
          completed: false,
          createdAt: new Date().toISOString(),
        };

        set({ todos: [...todos, newTodo] });
      },

      toggleTodo: (id) => {
        const { todos } = get();
        set({
          todos: todos.map(todo => 
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
          ),
        });
      },

      updateTodo: (id, newText) => {
        const { todos } = get();
        if (!newText.trim()) return;

        set({
          todos: todos.map(todo => 
            todo.id === id ? { ...todo, text: newText.trim() } : todo
          ),
        });
      },

      deleteTodo: (id) => {
        const { todos } = get();
        set({ todos: todos.filter(todo => todo.id !== id) });
      },

      setFilter: (filter) => {
        set({ filter });
      },

      getFilteredTodos: () => {
        const { todos, filter } = get();
        if (filter === 'active') return todos.filter(todo => !todo.completed);
        if (filter === 'completed') return todos.filter(todo => todo.completed);
        return todos;
      },

      getStats: () => {
        const { todos } = get();
        return {
          total: todos.length,
          active: todos.filter(todo => !todo.completed).length,
          completed: todos.filter(todo => todo.completed).length,
        };
      },
    }),
    {
      name: 'todo-storage',
      partialPersist: (state) => ({
        users: state.users,
      }),
    }
  )
);

export default useStore;