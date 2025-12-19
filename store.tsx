
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { User, FuelRecord, CompanySettings } from './types';

interface AppState {
  currentUser: User | null;
  records: FuelRecord[];
  drivers: User[];
  company: CompanySettings;
  login: (nameOrCpf: string, role: 'driver' | 'admin', password?: string) => boolean;
  logout: () => void;
  addRecord: (record: any) => void;
  registerDriver: (driver: Omit<User, 'id' | 'role'>) => void;
  updateDriver: (id: string, driverData: Partial<User>) => void;
  updateCompany: (settings: CompanySettings) => void;
  deleteDriver: (id: string) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

const STORAGE_KEY = 'trucklog_v2_data_v3';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [records, setRecords] = useState<FuelRecord[]>([]);
  const [drivers, setDrivers] = useState<User[]>([]);
  const [company, setCompany] = useState<CompanySettings>({
    name: '',
    logo: null,
    address: '',
    phone: '',
    email: ''
  });
  
  const isLoaded = useRef(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.records) setRecords(parsed.records);
        if (parsed.drivers) setDrivers(parsed.drivers);
        if (parsed.company) setCompany(parsed.company);
      } catch (e) {
        console.error("Erro ao restaurar dados:", e);
      }
    }
    isLoaded.current = true;
  }, []);

  useEffect(() => {
    if (!isLoaded.current) return;
    try {
      const data = JSON.stringify({ records, drivers, company });
      localStorage.setItem(STORAGE_KEY, data);
    } catch (e) {
      console.warn("Limite de armazenamento atingido.");
    }
  }, [records, drivers, company]);

  const login = (identifier: string, role: 'driver' | 'admin', password?: string): boolean => {
    if (role === 'admin') {
      if (password === 'admin') {
        setCurrentUser({ id: 'admin', name: 'Administrador', role: 'admin' });
        return true;
      }
      return false;
    } else {
      const cleanCpf = identifier.replace(/\D/g, '');
      const user = drivers.find(d => (d.cpf || '').replace(/\D/g, '') === cleanCpf);
      if (user) {
        setCurrentUser(user);
        return true;
      }
      return false;
    }
  };

  const logout = () => setCurrentUser(null);

  const registerDriver = (driverData: Omit<User, 'id' | 'role'>) => {
    const newDriver: User = {
      ...driverData,
      id: Date.now().toString(),
      role: 'driver'
    };
    setDrivers(prev => [newDriver, ...prev]);
  };

  const updateDriver = (id: string, driverData: Partial<User>) => {
    setDrivers(prev => prev.map(d => d.id === id ? { ...d, ...driverData } : d));
    // Atualiza o nome nos registros históricos também
    if (driverData.name) {
      setRecords(prev => prev.map(r => r.driverId === id ? { ...r, driverName: driverData.name! } : r));
    }
  };

  const deleteDriver = (id: string) => {
    if (window.confirm("Deseja excluir este motorista e todos os seus registros?")) {
      setDrivers(prev => prev.filter(d => d.id !== id));
      setRecords(prev => prev.filter(r => r.driverId !== id));
    }
  };

  const updateCompany = (settings: CompanySettings) => {
    setCompany(settings);
  };

  const addRecord = (newRecord: any) => {
    if (!currentUser) return;
    const lastRecord = [...records]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .find(r => r.driverId === currentUser.id);
    
    const odometerNum = Number(newRecord.odometer) || 0;
    const hourMeterNum = Number(newRecord.hourMeter) || 0;
    const litersNum = Number(newRecord.liters) || 0;
    const valueNum = Number(newRecord.value) || 0;

    const processedRecord: FuelRecord = {
      ...newRecord,
      id: Math.random().toString(36).substr(2, 9),
      driverId: currentUser.id,
      driverName: currentUser.name,
      truckPlate: currentUser.truckPlate || 'N/A',
      trailerPlate: currentUser.trailerPlate || 'N/A',
      refrigerationBrand: currentUser.refrigerationBrand || 'N/A',
      truckBrand: currentUser.truckPlate || 'Frota',
      odometer: odometerNum,
      hourMeter: hourMeterNum,
      liters: litersNum,
      value: valueNum,
      date: newRecord.date || new Date().toISOString(),
      photoTime: new Date().toISOString(),
      initialKm: lastRecord ? Number(lastRecord.odometer) : odometerNum,
      finalKm: odometerNum,
      initialHours: lastRecord ? Number(lastRecord.hourMeter) : hourMeterNum,
      finalHours: hourMeterNum
    };
    setRecords(prev => [processedRecord, ...prev]);
  };

  return (
    <AppContext.Provider value={{ 
      currentUser, records, drivers, company, 
      login, logout, addRecord, registerDriver, updateDriver, updateCompany, deleteDriver 
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
