import { SavedWork } from '../types';

const STORAGE_KEY = 'data_pure_saved_works';

export const saveWork = (work: SavedWork): void => {
    try {
        const existingWorks = getAllSavedWorks();
        const updatedWorks = [...existingWorks.filter(w => w.id !== work.id), work];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedWorks));
    } catch (error) {
        console.error('Failed to save work:', error);
    }
};

export const getAllSavedWorks = (): SavedWork[] => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error('Failed to retrieve saved works:', error);
        return [];
    }
};

export const getSavedWork = (id: string): SavedWork | null => {
    const works = getAllSavedWorks();
    return works.find(w => w.id === id) || null;
};

export const deleteSavedWork = (id: string): void => {
    try {
        const works = getAllSavedWorks();
        const filtered = works.filter(w => w.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    } catch (error) {
        console.error('Failed to delete saved work:', error);
    }
};

export const toggleStar = (id: string): void => {
    try {
        const works = getAllSavedWorks();
        const updated = works.map(w =>
            w.id === id ? { ...w, isStarred: !w.isStarred } : w
        );
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
        console.error('Failed to toggle star:', error);
    }
};

export const clearAllSaves = (): void => {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        console.error('Failed to clear saves:', error);
    }
};
