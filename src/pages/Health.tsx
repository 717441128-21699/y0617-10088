import { useState, useMemo } from 'react';
import {
  Heart,
  Scale,
  Syringe,
  Bug,
  Plus,
  X,
  AlertTriangle,
  Calendar,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';
import Layout from '@/components/Layout';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';
import type { HealthRecord, Pet } from '@/shared/types';

const recordTabs = [
  { key: 'weight', label: '体重记录', icon: Scale },
  { key: 'vaccine', label: '疫苗接种', icon: Syringe },
  { key: 'deworm', label: '驱虫记录', icon: Bug },
];

type ReminderItem = {
  id: string;
  type: 'vaccine' | 'deworm';
  title: string;
  nextDate: string;
  daysLeft: number;
  petName: string;
};

function getDaysBetween(date1: string, date2: string) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = d2.getTime() - d1.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

function addMonths(dateStr: string, months: number) {
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split('T')[0];
}

function formatDate(dateStr: string) {
  return dateStr.replace(/-/g, '/');
}

function WeightChart({ records, pet }: { records: HealthRecord[]; pet: Pet }) {
  const weightPoints = records
    .map((r) => ({
      date: r.date,
      weight: r.value,
    }))
    .filter((p): p is { date: string; weight: number } => p.weight !== undefined && p.weight !== null)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  if (weightPoints.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-warm-100 flex items-center justify-center">
          <Scale className="w-8 h-8 text-warm-500" />
        </div>
        <p className="text-warm-600 mb-2">暂无体重记录</p>
        <p className="text-sm text-warm-500">点击"添加记录"开始追踪体重变化</p>
      </div>
    );
  }

  const allWeights = weightPoints.map((p) => p.weight);
  const minWeight = Math.min(...allWeights) * 0.9;
  const maxWeight = Math.max(...allWeights) * 1.1;
  const weightRange = maxWeight - minWeight || 1;

  const chartHeight = 200;
  const chartWidth = weightPoints.length > 1 ? (weightPoints.length - 1) * 100 + 80 : 200;

  const getY = (w: number) =>
    chartHeight - ((w - minWeight) / weightRange) * (chartHeight - 40) - 20;
  const getX = (i: number) =>
    weightPoints.length > 1 ? 40 + (i / (weightPoints.length - 1)) * (chartWidth - 80) : chartWidth / 2;

  const pathD = weightPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(p.weight)}`)
    .join(' ');

  const areaD =
    pathD +
    ` L ${getX(weightPoints.length - 1)} ${chartHeight - 20} L ${getX(0)} ${chartHeight - 20} Z`;

  const lastWeight = weightPoints[weightPoints.length - 1].weight;
  const firstWeight = weightPoints[0].weight;
  const diff = lastWeight - firstWeight;

  return (
    <div>
      <div className="flex items-center justify-between mb-6 p-4 bg-warm-50 rounded-2xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center">
            <Scale className="w-7 h-7 text-primary-600" />
          </div>
          <div>
            <div className="text-sm text-warm-600 mb-0.5">当前体重</div>
            <div className="text-2xl font-bold text-warm-900">
              {lastWeight}
              <span className="text-base font-normal text-warm-600 ml-1">kg</span>
            </div>
          </div>
        </div>
        {weightPoints.length > 1 && (
          <div className="text-right">
            <div className="text-sm text-warm-600 mb-0.5">累计变化</div>
            <div
              className={cn(
                'text-lg font-bold flex items-center justify-end gap-1',
                diff > 0
                  ? 'text-primary-600'
                  : diff < 0
                  ? 'text-accent-600'
                  : 'text-warm-700'
              )}
            >
              {diff > 0 ? (
                <TrendingUp className="w-5 h-5" />
              ) : diff < 0 ? (
                <TrendingDown className="w-5 h-5" />
              ) : (
                <Minus className="w-5 h-5" />
              )}
              {diff > 0 ? '+' : ''}
              {diff.toFixed(1)} kg
            </div>
          </div>
        )}
      </div>

      <div className="overflow-x-auto scrollbar-hide">
        <svg
          width={Math.max(chartWidth, 400)}
          height={chartHeight + 40}
          className="min-w-full"
        >
          <defs>
            <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF8C42" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#FF8C42" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
            <g key={i}>
              <line
                x1={30}
                x2={Math.max(chartWidth, 400) - 10}
                y1={20 + ratio * (chartHeight - 40)}
                y2={20 + ratio * (chartHeight - 40)}
                stroke="#FDEBD0"
                strokeDasharray="4 4"
              />
              <text
                x={5}
                y={24 + ratio * (chartHeight - 40)}
                fontSize="10"
                fill="#997A60"
                textAnchor="start"
              >
                {(maxWeight - ratio * weightRange).toFixed(1)}
              </text>
            </g>
          ))}

          <path d={areaD} fill="url(#weightGradient)" />
          <path
            d={pathD}
            stroke="#FF8C42"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {weightPoints.map((p, i) => (
            <g key={i}>
              <circle cx={getX(i)} cy={getY(p.weight)} r="6" fill="#fff" stroke="#FF8C42" strokeWidth="3" />
              <circle cx={getX(i)} cy={getY(p.weight)} r="3" fill="#FF8C42" />
              <text
                x={getX(i)}
                y={getY(p.weight) - 14}
                fontSize="11"
                fontWeight="600"
                fill="#5C4431"
                textAnchor="middle"
              >
                {p.weight}kg
              </text>
              <text
                x={getX(i)}
                y={chartHeight + 15}
                fontSize="10"
                fill="#997A60"
                textAnchor="middle"
              >
                {p.date.slice(5).replace('-', '/')}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

function TimelineItem({ record }: { record: HealthRecord }) {
  const typeIcon =
    record.type === 'vaccine' ? (
      <Syringe className="w-4 h-4" />
    ) : record.type === 'deworm' ? (
      <Bug className="w-4 h-4" />
    ) : (
      <Scale className="w-4 h-4" />
    );

  const typeColor =
    record.type === 'vaccine'
      ? 'bg-accent-100 text-accent-700'
      : record.type === 'deworm'
      ? 'bg-purple-100 text-purple-700'
      : 'bg-primary-100 text-primary-700';

  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div
          className={cn(
            'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
            typeColor
          )}
        >
          {typeIcon}
        </div>
        <div className="w-0.5 flex-1 bg-warm-100 mt-2" />
      </div>
      <div className="flex-1 pb-6">
        <div className="card p-4">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <h4 className="font-semibold text-warm-900">
                {record.name || (record.type === 'vaccine' ? '疫苗接种' : record.type === 'deworm' ? '驱虫记录' : '体重记录')}
              </h4>
              <div className="flex items-center gap-3 mt-1 text-xs text-warm-600">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatDate(record.date)}
                </span>
                {record.value !== undefined && record.type === 'weight' && (
                  <span className="flex items-center gap-1">
                    <Scale className="w-3.5 h-3.5" />
                    {record.value} kg
                  </span>
                )}
              </div>
            </div>
          </div>
          {record.note && <p className="text-sm text-warm-700">{record.note}</p>}
          {record.nextDate && (
            <p className="text-xs text-accent-600 mt-2 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              下次日期：{formatDate(record.nextDate)}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Health() {
  const { pets, healthRecords, currentUser, addHealthRecord } = useAppStore();
  const [activePetId, setActivePetId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState('weight');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'weight' | 'vaccine' | 'deworm'>('weight');
  const [formData, setFormData] = useState({
    weight: '',
    name: '',
    note: '',
    date: new Date().toISOString().split('T')[0],
    nextDate: '',
  });
  const [petDropdownOpen, setPetDropdownOpen] = useState(false);

  const userPets = useMemo(() => {
    if (!currentUser) return [];
    return pets.filter((p) => p.userId === currentUser.id);
  }, [pets, currentUser]);

  if (activePetId === null && userPets.length > 0) {
    setActivePetId(userPets[0].id);
  }

  const activePet = userPets.find((p) => p.id === activePetId);

  const petRecords = useMemo(
    () =>
      activePet
        ? healthRecords
            .filter((r) => r.petId === activePet.id)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        : [],
    [healthRecords, activePet]
  );

  const reminders = useMemo<ReminderItem[]>(() => {
    const items: ReminderItem[] = [];
    const today = new Date().toISOString().split('T')[0];

    petRecords.forEach((r) => {
      if (r.type === 'vaccine') {
        const nextDate = r.nextDate || addMonths(r.date, 12);
        const daysLeft = getDaysBetween(today, nextDate);
        items.push({
          id: `${r.id}-v`,
          type: 'vaccine',
          title: r.name || '疫苗接种',
          nextDate,
          daysLeft,
          petName: activePet?.name || '',
        });
      }
      if (r.type === 'deworm') {
        const nextDate = r.nextDate || addMonths(r.date, 3);
        const daysLeft = getDaysBetween(today, nextDate);
        items.push({
          id: `${r.id}-d`,
          type: 'deworm',
          title: r.name || '驱虫记录',
          nextDate,
          daysLeft,
          petName: activePet?.name || '',
        });
      }
    });

    return items.sort((a, b) => a.daysLeft - b.daysLeft);
  }, [petRecords, activePet]);

  const weightRecords = useMemo(
    () => petRecords.filter((r) => r.type === 'weight'),
    [petRecords]
  );
  const vaccineRecords = useMemo(
    () => petRecords.filter((r) => r.type === 'vaccine'),
    [petRecords]
  );
  const dewormRecords = useMemo(
    () => petRecords.filter((r) => r.type === 'deworm'),
    [petRecords]
  );

  const openAddModal = (type: 'weight' | 'vaccine' | 'deworm') => {
    setModalType(type);
    setFormData({
      weight: '',
      name: type === 'weight' ? '体重记录' : type === 'vaccine' ? '疫苗接种' : '体内外驱虫',
      note: '',
      date: new Date().toISOString().split('T')[0],
      nextDate: '',
    });
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!activePet) return;

    const baseRecord = {
      petId: activePet.id,
      date: formData.date,
      nextDate: formData.nextDate || undefined,
      name: formData.name || undefined,
      note: formData.note || undefined,
    };

    if (modalType === 'weight') {
      if (!formData.weight) {
        alert('请输入体重');
        return;
      }
      addHealthRecord({
        ...baseRecord,
        type: 'weight',
        value: parseFloat(formData.weight),
      });
    } else if (modalType === 'vaccine') {
      addHealthRecord({
        ...baseRecord,
        type: 'vaccine',
      });
    } else if (modalType === 'deworm') {
      addHealthRecord({
        ...baseRecord,
        type: 'deworm',
      });
    }
    setShowModal(false);
  };

  const getUrgencyStyle = (daysLeft: number) => {
    if (daysLeft <= 0) return { bg: 'bg-red-100', text: 'text-red-700', label: '已到期', dot: 'bg-red-500' };
    if (daysLeft <= 14) return { bg: 'bg-amber-100', text: 'text-amber-700', label: '即将到期', dot: 'bg-amber-500' };
    return { bg: 'bg-accent-100', text: 'text-accent-700', label: '正常', dot: 'bg-accent-500' };
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-accent-400 via-accent-500 to-accent-600 p-8 text-white">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/3 -translate-x-1/4" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Heart className="w-7 h-7" />
              </div>
              <h1 className="font-display font-bold text-3xl">健康记录</h1>
            </div>
            <p className="text-white/90 text-lg">
              追踪宝贝的健康状况，疫苗驱虫不遗漏，体重变化一目了然
            </p>
          </div>
        </div>

        {userPets.length === 0 ? (
          <div className="card p-16 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-warm-100 flex items-center justify-center">
              <Heart className="w-10 h-10 text-warm-500" />
            </div>
            <h3 className="font-display font-semibold text-xl text-warm-900 mb-2">
              还没有添加宠物
            </h3>
            <p className="text-warm-600">先添加你的毛孩子，再来记录健康数据吧～</p>
          </div>
        ) : (
          <>
            <div className="card p-2 flex items-center gap-2 overflow-x-auto scrollbar-hide">
              {userPets.map((pet) => (
                <button
                  key={pet.id}
                  onClick={() => setActivePetId(pet.id)}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl shrink-0 transition-all duration-200',
                    activePetId === pet.id
                      ? 'bg-primary-500 text-white shadow-md'
                      : 'hover:bg-warm-100'
                  )}
                >
                  {pet.avatar ? (
                    <img
                      src={pet.avatar}
                      alt={pet.name}
                      className={cn(
                        'w-8 h-8 rounded-full object-cover border-2',
                        activePetId === pet.id ? 'border-white' : 'border-warm-100'
                      )}
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-white text-xs font-bold">
                      {pet.name[0]}
                    </div>
                  )}
                  <div className="text-left">
                    <div className="font-semibold text-sm">{pet.name}</div>
                    <div
                      className={cn(
                        'text-xs',
                        activePetId === pet.id ? 'text-white/80' : 'text-warm-500'
                      )}
                    >
                      {pet.breed}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {activePet && (
              <>
                <div className="card p-6">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="font-display font-bold text-lg text-warm-900 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-primary-500" />
                      健康提醒
                    </h3>
                  </div>

                  {reminders.length === 0 ? (
                    <div className="text-center py-8 bg-warm-50 rounded-2xl">
                      <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-accent-100 flex items-center justify-center">
                        <Heart className="w-7 h-7 text-accent-600" />
                      </div>
                      <p className="text-warm-700 font-medium">暂无到期提醒</p>
                      <p className="text-sm text-warm-500 mt-1">
                        添加疫苗或驱虫记录后会自动生成提醒
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {reminders.map((r) => {
                        const urgency = getUrgencyStyle(r.daysLeft);
                        return (
                          <div
                            key={r.id}
                            className={cn(
                              'flex items-center gap-4 p-4 rounded-2xl',
                              urgency.bg
                            )}
                          >
                            <div className={cn('w-3 h-3 rounded-full', urgency.dot)} />
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold text-warm-900 text-sm truncate">
                                {r.title}
                              </div>
                              <div className="text-xs text-warm-600 mt-0.5">
                                下次日期：{formatDate(r.nextDate)}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className={cn('text-xl font-bold', urgency.text)}>
                                {r.daysLeft <= 0 ? 0 : r.daysLeft}
                                <span className="text-xs font-normal ml-0.5">天</span>
                              </div>
                              <div className={cn('text-xs mt-0.5', urgency.text)}>
                                {urgency.label}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="card p-2 flex items-center gap-1 overflow-x-auto scrollbar-hide">
                  {recordTabs.map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={cn(
                        'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium shrink-0 transition-all duration-200',
                        activeTab === tab.key
                          ? 'bg-primary-500 text-white shadow-md'
                          : 'text-warm-700 hover:bg-warm-100'
                      )}
                    >
                      <tab.icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  ))}
                  <div className="flex-1" />
                  <button
                    onClick={() =>
                      openAddModal(activeTab as 'weight' | 'vaccine' | 'deworm')
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-warm-100 text-warm-800 hover:bg-warm-200 transition-colors shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    添加记录
                  </button>
                </div>

                <div className="card p-6">
                  {activeTab === 'weight' && <WeightChart records={weightRecords} pet={activePet} />}
                  {activeTab === 'vaccine' && (
                    vaccineRecords.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-warm-100 flex items-center justify-center">
                          <Syringe className="w-8 h-8 text-warm-500" />
                        </div>
                        <p className="text-warm-600 mb-2">暂无疫苗记录</p>
                        <p className="text-sm text-warm-500 mb-5">及时接种疫苗，守护毛孩子健康</p>
                        <button onClick={() => openAddModal('vaccine')} className="btn-primary">
                          <Plus className="w-4 h-4 mr-2" />
                          添加疫苗
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {vaccineRecords.map((r) => (
                          <TimelineItem key={r.id} record={r} />
                        ))}
                      </div>
                    )
                  )}
                  {activeTab === 'deworm' && (
                    dewormRecords.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-warm-100 flex items-center justify-center">
                          <Bug className="w-8 h-8 text-warm-500" />
                        </div>
                        <p className="text-warm-600 mb-2">暂无驱虫记录</p>
                        <p className="text-sm text-warm-500 mb-5">定期驱虫，远离寄生虫困扰</p>
                        <button onClick={() => openAddModal('deworm')} className="btn-primary">
                          <Plus className="w-4 h-4 mr-2" />
                          添加驱虫
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {dewormRecords.map((r) => (
                          <TimelineItem key={r.id} record={r} />
                        ))}
                      </div>
                    )
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-warm-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-card w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="sticky top-0 bg-white border-b border-warm-100 px-6 py-4 flex items-center justify-between rounded-t-3xl">
              <h2 className="font-display font-bold text-xl text-warm-900 flex items-center gap-2">
                {modalType === 'weight' && (
                  <><Scale className="w-5 h-5 text-primary-500" />添加体重记录</>
                )}
                {modalType === 'vaccine' && (
                  <><Syringe className="w-5 h-5 text-accent-500" />添加疫苗接种</>
                )}
                {modalType === 'deworm' && (
                  <><Bug className="w-5 h-5 text-purple-500" />添加驱虫记录</>
                )}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-xl hover:bg-warm-100 transition-colors"
              >
                <X className="w-5 h-5 text-warm-600" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {activePet && (
                <div className="relative">
                  <label className="block text-sm font-medium text-warm-800 mb-2">
                    选择宠物
                  </label>
                  <button
                    type="button"
                    onClick={() => setPetDropdownOpen(!petDropdownOpen)}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 border-warm-200 bg-white hover:border-primary-400 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {activePet.avatar ? (
                        <img src={activePet.avatar} alt={activePet.name} className="w-8 h-8 rounded-full object-cover" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-white text-xs font-bold">
                          {activePet.name[0]}
                        </div>
                      )}
                      <div className="text-left">
                        <div className="font-medium text-warm-900">{activePet.name}</div>
                        <div className="text-xs text-warm-600">{activePet.breed}</div>
                      </div>
                    </div>
                    <ChevronDown
                      className={cn(
                        'w-4 h-4 text-warm-500 transition-transform',
                        petDropdownOpen && 'rotate-180'
                      )}
                    />
                  </button>
                  {petDropdownOpen && (
                    <div className="absolute z-10 top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-card border border-warm-100 overflow-hidden animate-fade-in">
                      {userPets.map((pet) => (
                        <button
                          key={pet.id}
                          onClick={() => {
                            setActivePetId(pet.id);
                            setPetDropdownOpen(false);
                          }}
                          className={cn(
                            'w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-warm-50 transition-colors',
                            pet.id === activePetId ? 'bg-primary-50 text-primary-600' : 'text-warm-800'
                          )}
                        >
                          {pet.avatar ? (
                            <img src={pet.avatar} alt={pet.name} className="w-7 h-7 rounded-full object-cover" />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center text-white text-xs font-bold">
                              {pet.name[0]}
                            </div>
                          )}
                          <span>{pet.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {modalType === 'weight' && (
                <div>
                  <label className="block text-sm font-medium text-warm-800 mb-2">
                    体重 (kg) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                    placeholder="请输入体重"
                    className="input"
                  />
                </div>
              )}

              {modalType !== 'weight' && (
                <div>
                  <label className="block text-sm font-medium text-warm-800 mb-2">
                    项目名称
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={modalType === 'vaccine' ? '例如：狂犬疫苗、六联疫苗' : '例如：体内驱虫、体外驱虫'}
                    className="input"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-warm-800 mb-2">
                  日期
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="input"
                />
              </div>

              {modalType !== 'weight' && (
                <div>
                  <label className="block text-sm font-medium text-warm-800 mb-2">
                    下次日期
                  </label>
                  <input
                    type="date"
                    value={formData.nextDate}
                    onChange={(e) => setFormData({ ...formData, nextDate: e.target.value })}
                    className="input"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-warm-800 mb-2">
                  备注
                </label>
                <textarea
                  value={formData.note}
                  onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                  placeholder={modalType === 'weight' ? '记录饮食、运动等情况（选填）' : '记录反应、情况等（选填）'}
                  rows={3}
                  className="input resize-none"
                />
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t border-warm-100 px-6 py-4 flex items-center justify-end gap-3 rounded-b-3xl">
              <button onClick={() => setShowModal(false)} className="btn-secondary">
                取消
              </button>
              <button onClick={handleSubmit} className="btn-primary">
                <Plus className="w-4 h-4 mr-2" />
                保存记录
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
