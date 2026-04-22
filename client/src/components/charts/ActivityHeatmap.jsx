import { motion } from 'framer-motion';

const defaultData = (() => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const grid = [];
  days.forEach((day) => {
    hours.forEach((hour) => {
      const isBusinessHours = hour >= 9 && hour <= 17;
      const isWeekend = day === 'Sat' || day === 'Sun';
      const base = isBusinessHours && !isWeekend ? 60 : 20;
      grid.push({
        day,
        hour,
        value: Math.floor(base + Math.random() * 40),
      });
    });
  });
  return grid;
})();

const getColor = (value, isDark) => {
  if (value < 20) return isDark ? '#1e293b' : '#f1f5f9';
  if (value < 40) return isDark ? '#1e3a5f' : '#c7d2fe';
  if (value < 60) return isDark ? '#3730a3' : '#a5b4fc';
  if (value < 80) return isDark ? '#4f46e5' : '#818cf8';
  return isDark ? '#6366f1' : '#6366f1';
};

export default function ActivityHeatmap({ data }) {
  const heatData = data || defaultData;
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const hours = [0, 3, 6, 9, 12, 15, 18, 21];
  const isDark = document.documentElement.classList.contains('dark');

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[500px]">
        <div className="flex items-center mb-1">
          <div className="w-10" />
          <div className="flex flex-1 justify-between px-0.5">
            {hours.map((h) => (
              <span key={h} className="text-[10px] text-surface-400 w-8 text-center">
                {h.toString().padStart(2, '0')}:00
              </span>
            ))}
          </div>
        </div>
        {days.map((day) => (
          <div key={day} className="flex items-center gap-1 mb-0.5">
            <span className="text-[10px] text-surface-400 w-10 text-right pr-2">{day}</span>
            <div className="flex flex-1 gap-0.5">
              {Array.from({ length: 24 }, (_, hour) => {
                const cell = heatData.find((d) => d.day === day && d.hour === hour);
                return (
                  <motion.div
                    key={hour}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: (days.indexOf(day) * 24 + hour) * 0.002 }}
                    className="flex-1 h-5 rounded-sm cursor-pointer hover:ring-1 hover:ring-primary-400 transition-all"
                    style={{ backgroundColor: getColor(cell?.value || 0, isDark) }}
                    title={`${day} ${hour}:00 — ${cell?.value || 0} transactions`}
                  />
                );
              })}
            </div>
          </div>
        ))}
        <div className="flex items-center justify-end gap-1 mt-2">
          <span className="text-[10px] text-surface-400">Less</span>
          {[10, 30, 50, 70, 90].map((v) => (
            <div
              key={v}
              className="w-3 h-3 rounded-sm"
              style={{ backgroundColor: getColor(v, isDark) }}
            />
          ))}
          <span className="text-[10px] text-surface-400">More</span>
        </div>
      </div>
    </div>
  );
}
