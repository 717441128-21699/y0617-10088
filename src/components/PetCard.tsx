import { Link } from 'react-router-dom';
import {
  Cat,
  Dog,
  Bird,
  Bug,
  PawPrint,
  CalendarDays,
  Venus,
  Mars,
} from 'lucide-react';
import type { Pet } from '@/shared/types';
import { cn } from '@/lib/utils';

const speciesConfig: Record<
  Pet['species'],
  { label: string; icon: typeof Cat; color: string }
> = {
  cat: { label: '猫咪', icon: Cat, color: 'text-primary-600 bg-primary-50' },
  dog: { label: '狗狗', icon: Dog, color: 'text-accent-700 bg-accent-50' },
  bird: { label: '鸟类', icon: Bird, color: 'text-sky-600 bg-sky-50' },
  reptile: { label: '爬行', icon: Bug, color: 'text-emerald-600 bg-emerald-50' },
  other: { label: '其他', icon: PawPrint, color: 'text-warm-600 bg-warm-100' },
};

const genderConfig: Record<
  Pet['gender'],
  { label: string; icon: typeof Venus; color: string }
> = {
  female: { label: '妹妹', icon: Venus, color: 'text-rose-500 bg-rose-50' },
  male: { label: '弟弟', icon: Mars, color: 'text-sky-500 bg-sky-50' },
};

function calculateAge(birthdayStr: string): string {
  const today = new Date();
  const birthday = new Date(birthdayStr);
  const years = today.getFullYear() - birthday.getFullYear();
  const months = today.getMonth() - birthday.getMonth();
  const days = today.getDate() - birthday.getDate();

  if (years > 0) {
    const extraMonths = months < 0 || (months === 0 && days < 0) ? -1 : 0;
    const y = years + extraMonths;
    const m = (months + 12) % 12;
    if (y > 0 && m > 0) return `${y}岁${m}个月`;
    if (y > 0) return `${y}岁`;
  }

  if (months > 0 || (months === 0 && days >= 0)) {
    let totalMonths = months;
    if (days < 0) totalMonths -= 1;
    if (totalMonths <= 0) {
      const adjustedDays = days < 0 ? days + 30 : days;
      return `${Math.max(1, adjustedDays)}天`;
    }
    return `${totalMonths}个月`;
  }

  return '新生儿';
}

interface PetCardProps {
  pet: Pet;
  className?: string;
}

export default function PetCard({ pet, className }: PetCardProps) {
  const species = speciesConfig[pet.species];
  const gender = genderConfig[pet.gender];
  const SpeciesIcon = species.icon;
  const GenderIcon = gender.icon;
  const age = calculateAge(pet.birthday);

  return (
    <Link
      to={`/pet/${pet.id}`}
      className={cn(
        'card p-4 flex flex-col gap-3 hover:shadow-card transition-all duration-300 group overflow-hidden relative animate-slide-up',
        className
      )}
    >
      <div className="relative aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-warm-50 to-warm-100 flex-shrink-0">
        {pet.avatar ? (
          <img
            src={pet.avatar}
            alt={pet.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <SpeciesIcon className="w-16 h-16 text-warm-300" />
          </div>
        )}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          <span
            className={cn(
              'inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold backdrop-blur-xs',
              species.color
            )}
          >
            <SpeciesIcon className="w-3 h-3" />
            {species.label}
          </span>
          <span
            className={cn(
              'inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium backdrop-blur-xs',
              gender.color
            )}
          >
            <GenderIcon className="w-3 h-3" />
            {gender.label}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-1 flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-bold text-lg text-warm-900 truncate group-hover:text-primary-600 transition-colors">
            {pet.name}
          </h3>
        </div>
        <p className="text-sm text-warm-600 truncate">{pet.breed}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className="inline-flex items-center gap-1 text-xs text-warm-500">
            <CalendarDays className="w-3 h-3" />
            {age}
          </span>
        </div>
      </div>
    </Link>
  );
}
