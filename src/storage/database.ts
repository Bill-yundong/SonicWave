import { openDB, IDBPDatabase } from 'idb';
import { OscillatorConfig } from '../audio/oscillator';
import { EnvelopeConfig } from '../audio/envelope';

export interface Preset {
  id: string;
  name: string;
  oscillators: OscillatorConfig[];
  envelope: EnvelopeConfig;
  createdAt: Date;
  updatedAt?: Date;
}

interface WaveformData {
  id: string;
  name: string;
  sampleRate: number;
  length: number;
  duration: number;
  channels: number;
  data: Float32Array[];
  createdAt: Date;
}

const DB_NAME = 'SonicWaveDB';
const DB_VERSION = 1;

let database: IDBPDatabase | null = null;

async function getDatabase(): Promise<IDBPDatabase> {
  if (database) return database;
  
  database = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('presets')) {
        const presetStore = db.createObjectStore('presets', { keyPath: 'id' });
        presetStore.createIndex('name', 'name', { unique: false });
        presetStore.createIndex('createdAt', 'createdAt', { unique: false });
      }
      
      if (!db.objectStoreNames.contains('waveforms')) {
        const waveformStore = db.createObjectStore('waveforms', { keyPath: 'id' });
        waveformStore.createIndex('name', 'name', { unique: false });
        waveformStore.createIndex('createdAt', 'createdAt', { unique: false });
      }
    }
  });
  
  return database;
}

export async function initDatabase(): Promise<void> {
  await getDatabase();
  console.log('IndexedDB 初始化完成');
}

export async function savePreset(preset: Omit<Preset, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Promise<string> {
  const db = await getDatabase();
  const now = new Date();
  
  const presetToSave: Preset = {
    id: preset.id || crypto.randomUUID(),
    name: preset.name,
    oscillators: preset.oscillators,
    envelope: preset.envelope,
    createdAt: now,
    updatedAt: now
  };
  
  await db.put('presets', presetToSave);
  return presetToSave.id;
}

export async function getPreset(id: string): Promise<Preset | undefined> {
  const db = await getDatabase();
  return await db.get('presets', id);
}

export async function getPresets(): Promise<Preset[]> {
  const db = await getDatabase();
  const presets = await db.getAll('presets');
  return presets.sort((a: Preset, b: Preset) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function updatePreset(id: string, updates: Partial<Preset>): Promise<void> {
  const db = await getDatabase();
  const existing = await db.get('presets', id);
  
  if (!existing) {
    throw new Error(`预设 ${id} 不存在`);
  }
  
  const updated: Preset = {
    ...existing,
    ...updates,
    updatedAt: new Date()
  };
  
  await db.put('presets', updated);
}

export async function deletePreset(id: string): Promise<void> {
  const db = await getDatabase();
  await db.delete('presets', id);
}

export async function saveWaveform(waveform: Omit<WaveformData, 'id' | 'createdAt'> & { id?: string }): Promise<string> {
  const db = await getDatabase();
  const now = new Date();
  
  const waveformToSave: WaveformData = {
    id: waveform.id || crypto.randomUUID(),
    name: waveform.name,
    sampleRate: waveform.sampleRate,
    length: waveform.length,
    duration: waveform.duration,
    channels: waveform.channels,
    data: waveform.data,
    createdAt: now
  };
  
  await db.put('waveforms', waveformToSave);
  return waveformToSave.id;
}

export async function getWaveform(id: string): Promise<WaveformData | undefined> {
  const db = await getDatabase();
  return await db.get('waveforms', id);
}

export async function getWaveforms(): Promise<WaveformData[]> {
  const db = await getDatabase();
  const waveforms = await db.getAll('waveforms');
  return waveforms.sort((a: WaveformData, b: WaveformData) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function deleteWaveform(id: string): Promise<void> {
  const db = await getDatabase();
  await db.delete('waveforms', id);
}

export async function exportPreset(preset: Preset): Promise<string> {
  const exportData = {
    version: 1,
    type: 'preset',
    exportDate: new Date().toISOString(),
    data: preset
  };
  
  return JSON.stringify(exportData, null, 2);
}

export async function importPreset(jsonString: string): Promise<string> {
  try {
    const parsed = JSON.parse(jsonString);
    
    if (parsed.version !== 1 || parsed.type !== 'preset') {
      throw new Error('无效的预设文件格式');
    }
    
    const preset = parsed.data;
    preset.id = crypto.randomUUID();
    preset.createdAt = new Date();
    
    return await savePreset(preset);
  } catch (error) {
    throw new Error(`导入预设失败: ${(error as Error).message}`);
  }
}

export async function exportWaveform(waveform: WaveformData): Promise<Blob> {
  const exportData = {
    version: 1,
    type: 'waveform',
    exportDate: new Date().toISOString(),
    data: {
      ...waveform,
      data: waveform.data.map(ch => Array.from(ch))
    }
  };
  
  const jsonString = JSON.stringify(exportData);
  return new Blob([jsonString], { type: 'application/json' });
}

export async function importWaveform(jsonString: string): Promise<string> {
  try {
    const parsed = JSON.parse(jsonString);
    
    if (parsed.version !== 1 || parsed.type !== 'waveform') {
      throw new Error('无效的波形文件格式');
    }
    
    const waveform = parsed.data;
    waveform.id = crypto.randomUUID();
    waveform.createdAt = new Date();
    waveform.data = waveform.data.map((ch: number[]) => new Float32Array(ch));
    
    return await saveWaveform(waveform);
  } catch (error) {
    throw new Error(`导入波形失败: ${(error as Error).message}`);
  }
}

export function closeDatabase(): void {
  if (database) {
    database.close();
    database = null;
  }
}
