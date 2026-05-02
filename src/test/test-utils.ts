export interface TestCase {
  id: string;
  name: string;
  description: string;
  category: string;
  subcategory: string;
  priority: 'high' | 'medium' | 'low';
  coveredFiles: string[];
  coveredLines: { file: string; lines: number[] }[];
  preconditions: string[];
  steps: { step: number; action: string; expectedResult: string }[];
  testType: 'unit' | 'integration' | 'e2e';
}

export interface TestResult {
  testCase: TestCase;
  status: 'passed' | 'failed' | 'pending' | 'skipped';
  actualResult?: string;
  error?: string;
  duration?: number;
  timestamp: Date;
}

export interface TestReport {
  projectName: string;
  version: string;
  testDate: Date;
  summary: {
    total: number;
    passed: number;
    failed: number;
    pending: number;
    skipped: number;
    coverage: number;
  };
  categories: {
    name: string;
    total: number;
    passed: number;
    failed: number;
    testCases: TestResult[];
  }[];
  codeCoverage: {
    totalFiles: number;
    coveredFiles: number;
    files: {
      path: string;
      coveredLines: number;
      totalLines: number;
      coveragePercentage: number;
    }[];
  };
  environment: {
    browser: string;
    userAgent: string;
    language: string;
    screenResolution: string;
  };
  issues: {
    testCaseId: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    description: string;
    suggestion: string;
  }[];
}

export function createTestReportTemplate(): TestReport {
  return {
    projectName: 'SonicWave',
    version: '1.0.0',
    testDate: new Date(),
    summary: {
      total: 0,
      passed: 0,
      failed: 0,
      pending: 0,
      skipped: 0,
      coverage: 0
    },
    categories: [],
    codeCoverage: {
      totalFiles: 0,
      coveredFiles: 0,
      files: []
    },
    environment: {
      browser: typeof navigator !== 'undefined' ? navigator.appName : 'Node.js',
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Node.js Environment',
      language: typeof navigator !== 'undefined' ? navigator.language : 'en-US',
      screenResolution: typeof window !== 'undefined' 
        ? `${window.screen.width}x${window.screen.height}` 
        : 'N/A'
    },
    issues: []
  };
}

export const testCases: TestCase[] = [
  {
    id: 'TC-001',
    name: '音频上下文初始化',
    description: '验证 AudioContext 能够正确初始化和恢复',
    category: 'Web Audio API',
    subcategory: '音频引擎',
    priority: 'high',
    coveredFiles: ['src/audio/engine.ts'],
    coveredLines: [
      { file: 'src/audio/engine.ts', lines: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] }
    ],
    preconditions: [
      '浏览器支持 Web Audio API',
      '用户已点击启动按钮'
    ],
    steps: [
      { step: 1, action: '调用 initAudioContext() 函数', expectedResult: 'AudioContext 成功创建' },
      { step: 2, action: '检查 AudioContext 状态', expectedResult: '状态为 running' },
      { step: 3, action: '再次调用 initAudioContext()', expectedResult: '返回相同的上下文实例（单例模式）' }
    ],
    testType: 'unit'
  },
  {
    id: 'TC-002',
    name: '振荡器创建与配置',
    description: '验证 Oscillator 类能够正确创建和初始化',
    category: 'Web Audio API',
    subcategory: '多振荡器系统',
    priority: 'high',
    coveredFiles: ['src/audio/oscillator.ts'],
    coveredLines: [
      { file: 'src/audio/oscillator.ts', lines: [18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30] }
    ],
    preconditions: [
      'AudioContext 已初始化'
    ],
    steps: [
      { step: 1, action: '使用默认配置创建振荡器', expectedResult: '振荡器创建成功，类型为 sine，频率 440Hz' },
      { step: 2, action: '使用自定义配置创建振荡器（sawtooth, 880Hz, 0.8 gain）', expectedResult: '振荡器按指定参数创建' },
      { step: 3, action: '读取振荡器配置', expectedResult: '返回的配置与创建时一致' }
    ],
    testType: 'unit'
  },
  {
    id: 'TC-003',
    name: '振荡器启动与停止',
    description: '验证振荡器能够正确启动和停止',
    category: 'Web Audio API',
    subcategory: '多振荡器系统',
    priority: 'high',
    coveredFiles: ['src/audio/oscillator.ts'],
    coveredLines: [
      { file: 'src/audio/oscillator.ts', lines: [51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86] }
    ],
    preconditions: [
      'AudioContext 已初始化',
      '振荡器已创建'
    ],
    steps: [
      { step: 1, action: '调用 start() 方法', expectedResult: 'isActive 变为 true，振荡器开始发声' },
      { step: 2, action: '检查 gainNode 值', expectedResult: '音量平滑淡入到指定值' },
      { step: 3, action: '再次调用 start()', expectedResult: '无操作，振荡器保持运行' },
      { step: 4, action: '调用 stop() 方法', expectedResult: 'isActive 立即变为 false' },
      { step: 5, action: '等待 15ms 后检查', expectedResult: '振荡器节点已断开连接' }
    ],
    testType: 'unit'
  },
  {
    id: 'TC-004',
    name: '振荡器参数调节',
    description: '验证振荡器参数能够实时调节',
    category: 'Web Audio API',
    subcategory: '多振荡器系统',
    priority: 'high',
    coveredFiles: ['src/audio/oscillator.ts', 'src/components/OscillatorControl.tsx'],
    coveredLines: [
      { file: 'src/audio/oscillator.ts', lines: [82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110] },
      { file: 'src/components/OscillatorControl.tsx', lines: [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66] }
    ],
    preconditions: [
      'AudioContext 已初始化',
      '振荡器已创建并启动'
    ],
    steps: [
      { step: 1, action: '设置类型为 square', expectedResult: 'oscillator.type 变为 square，_config.type 更新' },
      { step: 2, action: '设置频率为 1000Hz', expectedResult: '频率值更新，oscillator.frequency 实时变化' },
      { step: 3, action: '设置音高偏移为 100 音分', expectedResult: 'detune 参数更新' },
      { step: 4, action: '设置音量为 0.5', expectedResult: 'gainNode.gain 值变为 0.5' },
      { step: 5, action: '测试边界值：频率设为 19Hz', expectedResult: '被限制为 20Hz' },
      { step: 6, action: '测试边界值：频率设为 20001Hz', expectedResult: '被限制为 20000Hz' },
      { step: 7, action: '测试边界值：音量设为 1.1', expectedResult: '被限制为 1.0' }
    ],
    testType: 'unit'
  },
  {
    id: 'TC-005',
    name: '多振荡器管理',
    description: '验证 AudioEngine 能够管理多个振荡器',
    category: 'Web Audio API',
    subcategory: '多振荡器系统',
    priority: 'high',
    coveredFiles: ['src/audio/engine.ts', 'src/components/OscillatorControl.tsx'],
    coveredLines: [
      { file: 'src/audio/engine.ts', lines: [62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 88, 89, 90, 91, 92, 93, 94, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116] },
      { file: 'src/components/OscillatorControl.tsx', lines: [68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82] }
    ],
    preconditions: [
      'AudioEngine 已初始化'
    ],
    steps: [
      { step: 1, action: '检查初始振荡器数量', expectedResult: '有 2 个默认振荡器' },
      { step: 2, action: '添加新振荡器', expectedResult: '振荡器数量变为 3，新振荡器连接到 masterGain' },
      { step: 3, action: '获取振荡器配置列表', expectedResult: '返回 3 个振荡器的配置' },
      { step: 4, action: '移除一个振荡器', expectedResult: '振荡器数量减少，该振荡器被停止和清理' },
      { step: 5, action: '尝试移除最后一个振荡器', expectedResult: '操作被阻止（至少保留 1 个振荡器）' }
    ],
    testType: 'integration'
  },
  {
    id: 'TC-006',
    name: '包络发生器初始化',
    description: '验证 EnvelopeGenerator 类正确初始化',
    category: 'ADSR 包络',
    subcategory: '包络配置',
    priority: 'high',
    coveredFiles: ['src/audio/envelope.ts'],
    coveredLines: [
      { file: 'src/audio/envelope.ts', lines: [14, 15, 16, 17, 18, 19, 20, 21, 22] }
    ],
    preconditions: [
      'AudioContext 已初始化'
    ],
    steps: [
      { step: 1, action: '创建默认包络发生器', expectedResult: 'Attack: 10ms, Decay: 100ms, Sustain: 70%, Release: 500ms' },
      { step: 2, action: '创建自定义参数包络', expectedResult: '按指定参数初始化' },
      { step: 3, action: '读取当前配置', expectedResult: '返回的配置与创建时一致' }
    ],
    testType: 'unit'
  },
  {
    id: 'TC-007',
    name: '包络参数调节',
    description: '验证包络参数能够实时调节',
    category: 'ADSR 包络',
    subcategory: '包络配置',
    priority: 'high',
    coveredFiles: ['src/audio/envelope.ts', 'src/components/EnvelopeEditor.tsx'],
    coveredLines: [
      { file: 'src/audio/envelope.ts', lines: [32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46] },
      { file: 'src/components/EnvelopeEditor.tsx', lines: [32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50] }
    ],
    preconditions: [
      'EnvelopeGenerator 已创建'
    ],
    steps: [
      { step: 1, action: '设置 Attack 为 500ms', expectedResult: '_config.attack 更新为 0.5，最小值限制为 1ms' },
      { step: 2, action: '设置 Decay 为 300ms', expectedResult: '_config.decay 更新为 0.3' },
      { step: 3, action: '设置 Sustain 为 50%', expectedResult: '_config.sustain 更新为 0.5，限制在 0-1 之间' },
      { step: 4, action: '设置 Release 为 1000ms', expectedResult: '_config.release 更新为 1.0' },
      { step: 5, action: '测试边界值：Sustain 设为 1.1', expectedResult: '被限制为 1.0' }
    ],
    testType: 'unit'
  },
  {
    id: 'TC-008',
    name: '包络曲线可视化',
    description: '验证包络曲线能够正确生成和绘制',
    category: 'ADSR 包络',
    subcategory: '可视化',
    priority: 'medium',
    coveredFiles: ['src/audio/envelope.ts', 'src/components/EnvelopeEditor.tsx'],
    coveredLines: [
      { file: 'src/audio/envelope.ts', lines: [120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133] },
      { file: 'src/components/EnvelopeEditor.tsx', lines: [56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155] }
    ],
    preconditions: [
      'EnvelopeEditor 组件已渲染'
    ],
    steps: [
      { step: 1, action: '获取包络点数据', expectedResult: '返回 5 个点：起点、Attack 峰值、Decay 结束、Sustain 结束、Release 结束' },
      { step: 2, action: '修改 Attack 参数', expectedResult: '第二个点的 X 坐标变化' },
      { step: 3, action: '修改 Sustain 参数', expectedResult: '第三、四个点的 Y 坐标变化' },
      { step: 4, action: '检查绘制代码', expectedResult: 'Canvas 绘制使用正确的颜色和线宽' }
    ],
    testType: 'integration'
  },
  {
    id: 'TC-009',
    name: '频谱分析器初始化',
    description: '验证频谱分析器正确初始化',
    category: '实时频谱分析',
    subcategory: '可视化',
    priority: 'high',
    coveredFiles: ['src/audio/engine.ts', 'src/components/SpectrumAnalyzer.tsx'],
    coveredLines: [
      { file: 'src/audio/engine.ts', lines: [37, 40, 43, 44] },
      { file: 'src/components/SpectrumAnalyzer.tsx', lines: [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116] }
    ],
    preconditions: [
      'AudioEngine 已初始化'
    ],
    steps: [
      { step: 1, action: '检查 AnalyserNode 配置', expectedResult: 'fftSize = 2048，正确连接到 masterGain 和 destination' },
      { step: 2, action: '获取频率数据', expectedResult: '返回 Uint8Array，长度为 1024（frequencyBinCount）' },
      { step: 3, action: '获取时域数据', expectedResult: '返回 Uint8Array，包含波形样本' },
      { step: 4, action: '检查 Canvas 渲染', expectedResult: '柱状图和波形线正确绘制' }
    ],
    testType: 'integration'
  },
  {
    id: 'TC-010',
    name: 'AudioWorklet 模块加载',
    description: '验证 AudioWorklet 能够正确加载和初始化',
    category: 'AudioWorklet',
    subcategory: '信号处理引擎',
    priority: 'high',
    coveredFiles: ['src/audio/worklet-manager.ts', 'public/worklets/custom-processor.js'],
    coveredLines: [
      { file: 'src/audio/worklet-manager.ts', lines: [32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59] },
      { file: 'public/worklets/custom-processor.js', lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172] }
    ],
    preconditions: [
      'AudioContext 已初始化',
      '浏览器支持 AudioWorklet'
    ],
    steps: [
      { step: 1, action: '调用 workletManager.init()', expectedResult: 'addModule 成功，workletNode 创建' },
      { step: 2, action: '检查参数描述符', expectedResult: 'gain, cutoff, resonance 参数正确注册' },
      { step: 3, action: '验证 loaded 状态', expectedResult: 'loaded 变为 true' },
      { step: 4, action: '测试消息通信', expectedResult: 'PING-PONG 消息正确传递' }
    ],
    testType: 'integration'
  },
  {
    id: 'TC-011',
    name: 'AudioWorklet 信号处理',
    description: '验证 AudioWorklet 处理器正确处理音频信号',
    category: 'AudioWorklet',
    subcategory: '信号处理引擎',
    priority: 'high',
    coveredFiles: ['src/audio/worklet-manager.ts', 'public/worklets/custom-processor.js'],
    coveredLines: [
      { file: 'src/audio/worklet-manager.ts', lines: [80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146] },
      { file: 'public/worklets/custom-processor.js', lines: [71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170] }
    ],
    preconditions: [
      'AudioWorklet 已加载'
    ],
    steps: [
      { step: 1, action: '设置 gain 参数为 0.5', expectedResult: 'gain AudioParam 值更新' },
      { step: 2, action: '设置 cutoff 为 1000Hz', expectedResult: '滤波器截止频率更新' },
      { step: 3, action: '设置 resonance 为 0.5', expectedResult: '滤波器共振更新' },
      { step: 4, action: '发送 SET_DELAY 消息', expectedResult: '延迟参数更新' },
      { step: 5, action: '发送 SET_DISTORTION 消息', expectedResult: '失真参数更新' },
      { step: 6, action: '测试处理链：低通滤波 → 延迟 → 失真', expectedResult: 'process() 方法按顺序应用效果' }
    ],
    testType: 'integration'
  },
  {
    id: 'TC-012',
    name: 'IndexedDB 初始化',
    description: '验证 IndexedDB 能够正确初始化和升级',
    category: 'IndexedDB 存储',
    subcategory: '数据库管理',
    priority: 'high',
    coveredFiles: ['src/storage/database.ts'],
    coveredLines: [
      { file: 'src/storage/database.ts', lines: [30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 52, 53, 54, 55] }
    ],
    preconditions: [
      '浏览器支持 IndexedDB',
      'idb 库已安装'
    ],
    steps: [
      { step: 1, action: '调用 initDatabase()', expectedResult: '数据库 SonicWaveDB 版本 1 打开' },
      { step: 2, action: '检查对象存储', expectedResult: 'presets 和 waveforms 两个存储存在' },
      { step: 3, action: '检查索引', expectedResult: 'name 和 createdAt 索引已创建' },
      { step: 4, action: '再次调用 initDatabase()', expectedResult: '返回相同的数据库实例' }
    ],
    testType: 'unit'
  },
  {
    id: 'TC-013',
    name: '预设保存与加载',
    description: '验证预设能够正确保存和加载',
    category: 'IndexedDB 存储',
    subcategory: '预设管理',
    priority: 'high',
    coveredFiles: ['src/storage/database.ts', 'src/App.tsx'],
    coveredLines: [
      { file: 'src/storage/database.ts', lines: [57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107] },
      { file: 'src/App.tsx', lines: [34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48] }
    ],
    preconditions: [
      '数据库已初始化',
      'AudioEngine 已初始化'
    ],
    steps: [
      { step: 1, action: '保存测试预设 "Test Preset"', expectedResult: 'ID 返回，数据存储成功' },
      { step: 2, action: '获取所有预设列表', expectedResult: '列表包含刚才保存的预设' },
      { step: 3, action: '按 ID 获取预设', expectedResult: '返回正确的预设数据' },
      { step: 4, action: '加载预设到 AudioEngine', expectedResult: '振荡器和包络配置恢复' },
      { step: 5, action: '删除预设', expectedResult: '预设从存储中移除' }
    ],
    testType: 'integration'
  },
  {
    id: 'TC-014',
    name: '预设导入导出',
    description: '验证预设能够正确导入和导出',
    category: 'IndexedDB 存储',
    subcategory: '预设管理',
    priority: 'medium',
    coveredFiles: ['src/storage/database.ts'],
    coveredLines: [
      { file: 'src/storage/database.ts', lines: [146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173] }
    ],
    preconditions: [
      '数据库已初始化'
    ],
    steps: [
      { step: 1, action: '导出测试预设', expectedResult: 'JSON 格式正确，包含 version, type, exportDate, data' },
      { step: 2, action: '修改导出的 JSON', expectedResult: '可以手动编辑数据' },
      { step: 3, action: '导入修改后的预设', expectedResult: '新预设保存，分配新 ID' },
      { step: 4, action: '测试无效格式导入', expectedResult: '抛出错误，不保存数据' }
    ],
    testType: 'unit'
  },
  {
    id: 'TC-015',
    name: 'UI 组件渲染与交互',
    description: '验证所有 UI 组件正确渲染和交互',
    category: '用户界面',
    subcategory: '组件测试',
    priority: 'high',
    coveredFiles: ['src/App.tsx', 'src/components/OscillatorControl.tsx', 'src/components/SpectrumAnalyzer.tsx', 'src/components/EnvelopeEditor.tsx', 'src/index.css'],
    coveredLines: [
      { file: 'src/App.tsx', lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116] },
      { file: 'src/components/OscillatorControl.tsx', lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195, 196, 197] },
      { file: 'src/components/SpectrumAnalyzer.tsx', lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119] },
      { file: 'src/components/EnvelopeEditor.tsx', lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195, 196, 197, 198, 199, 200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 225, 226, 227, 228, 229, 230, 231, 232, 233, 234, 235, 236, 237, 238, 239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 252, 253, 254] }
    ],
    preconditions: [
      '应用已加载',
      '音频引擎已启动'
    ],
    steps: [
      { step: 1, action: '检查初始界面', expectedResult: '显示启动按钮，主界面隐藏' },
      { step: 2, action: '点击启动按钮', expectedResult: '主界面显示，包含三个面板' },
      { step: 3, action: '检查振荡器面板', expectedResult: '显示 2 个振荡器，所有控件可交互（无 disabled）' },
      { step: 4, action: '检查包络面板', expectedResult: '显示 4 个滑块和 Canvas 图形' },
      { step: 5, action: '检查频谱面板', expectedResult: 'Canvas 渲染频谱柱状图和波形' },
      { step: 6, action: '检查预设面板', expectedResult: '显示输入框、保存按钮和预设列表' },
      { step: 7, action: '测试响应式布局', expectedResult: '屏幕大小变化时布局正确调整' }
    ],
    testType: 'e2e'
  },
  {
    id: 'TC-016',
    name: '集成流程测试',
    description: '端到端测试完整用户流程',
    category: '端到端测试',
    subcategory: '用户流程',
    priority: 'high',
    coveredFiles: ['src/App.tsx', 'src/audio/engine.ts', 'src/audio/oscillator.ts', 'src/audio/envelope.ts', 'src/storage/database.ts'],
    coveredLines: [
      { file: 'src/App.tsx', lines: [23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48] },
      { file: 'src/audio/engine.ts', lines: [34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 88, 89, 90, 91, 92, 93, 94, 96, 97, 98, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 118, 119, 120, 121, 122, 123, 124, 125, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 191, 192, 193, 194, 195, 196, 198, 199, 200, 201, 202, 203, 205, 206, 207, 208, 209, 210, 211, 212, 213, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 225, 226, 227, 228, 229, 230, 231, 232, 233, 234, 235] },
      { file: 'src/storage/database.ts', lines: [52, 53, 54, 55, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 79, 80, 81, 82, 83, 84, 85] }
    ],
    preconditions: [
      '浏览器支持 Web Audio API 和 IndexedDB'
    ],
    steps: [
      { step: 1, action: '用户访问应用', expectedResult: '显示启动界面' },
      { step: 2, action: '用户点击启动音频引擎', expectedResult: 'AudioContext 初始化，AudioEngine 创建' },
      { step: 3, action: '用户调整振荡器参数（频率 880Hz，音量 0.6，类型 sawtooth）', expectedResult: '参数实时更新' },
      { step: 4, action: '用户启动振荡器', expectedResult: '振荡器开始发声，频谱分析器显示活动' },
      { step: 5, action: '用户调整包络参数（Attack 200ms，Decay 500ms，Sustain 50%，Release 1000ms）', expectedResult: '包络曲线更新' },
      { step: 6, action: '用户输入预设名称 "My Synth" 并点击保存', expectedResult: '预设保存到 IndexedDB' },
      { step: 7, action: '用户调整其他参数', expectedResult: '参数变化不影响已保存的预设' },
      { step: 8, action: '用户点击加载 "My Synth" 预设', expectedResult: '所有参数恢复到保存时的状态' },
      { step: 9, action: '用户关闭页面', expectedResult: 'AudioEngine 正确清理，资源释放' }
    ],
    testType: 'e2e'
  }
];
