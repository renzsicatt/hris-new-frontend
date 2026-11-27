import React, { useState } from 'react';
import {
  ArrowUpRight,
  BookOpenCheck,
  Cake,
  CalendarDays,
  ClipboardSignature,
  GraduationCap,
  Plus,
  UserCheck,
  Users,
} from 'lucide-react';
import { APPLICANT_MONTHLY_COUNTS } from '../../data/mockHrisData';
import type {
  ApplicantRecord,
  EmployeeRecord,
  HolidayCalendarItem,
  ModuleRouteKey,
  TrainingScheduleItem,
} from '../../types/hris';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { MonthSwitcher } from '../../components/ui/MonthSwitcher';
import { SectionCard } from '../../components/ui/SectionCard';

interface Dashboard2ViewProps {
  employees: EmployeeRecord[];
  applicants: ApplicantRecord[];
  holidays: HolidayCalendarItem[];
  trainings: TrainingScheduleItem[];
  onNavigate: (route: ModuleRouteKey) => void;
}

export const Dashboard2View: React.FC<Dashboard2ViewProps> = ({
  employees,
  applicants,
  holidays,
  trainings,
  onNavigate,
}) => {
  const [holidayMonth, setHolidayMonth] = useState(10); // November
  const [birthdayMonth, setBirthdayMonth] = useState(10); // November

  const examCount = applicants.filter((a) => a.stage === 'FOR EXAM').length;
  const interviewCount = applicants.filter((a) => a.stage === 'FOR INTERVIEW').length;
  const activeEmployees = employees.filter((e) => !e.is_separated);

  const maleCount = activeEmployees.filter((e) => e.sex === 'M').length;
  const femaleCount = activeEmployees.filter((e) => e.sex === 'F').length;
  const totalHeadcount = Math.max(1, maleCount + femaleCount);
  const femalePct = Math.round((femaleCount / totalHeadcount) * 100);
  const malePct = 100 - femalePct;

  const filteredHolidays = holidays.filter((h) => h.month_index === holidayMonth);
  const filteredBirthdays = activeEmployees.filter((emp) => {
    const m = Number(emp.birth_date.split('-')[1]) - 1;
    return m === birthdayMonth;
  });

  const maxApplicantBar = Math.max(...APPLICANT_MONTHLY_COUNTS.map((d) => d.count), 1);

  const kpiCards = [
    {
      title: 'Scheduled for Exam',
      subtitle: 'Count of Total Exam',
      count: examCount,
      icon: ClipboardSignature,
      tone: 'bg-amber-50 text-amber-600 border-amber-200/70',
      target: 'rsp-applicant-exam' as ModuleRouteKey,
    },
    {
      title: 'Scheduled for Interview',
      subtitle: 'Count of Total Interview',
      count: interviewCount,
      icon: UserCheck,
      tone: 'bg-blue-50 text-blue-600 border-blue-200/70',
      target: 'rsp-applicant-interview' as ModuleRouteKey,
    },
    {
      title: 'Active Personnel',
      subtitle: 'Count of Total Employee',
      count: activeEmployees.length,
      icon: Users,
      tone: 'bg-sky-50 text-[#0E4194] border-sky-200/80',
      target: 'personnel-profile' as ModuleRouteKey,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Clean Editorial Executive Header with BIR Seal */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-1">
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white p-2 border border-blue-100 shadow-card">
                <img
                  src="/bir-logo.png"
                  alt="Bureau of Internal Revenue"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-200/80 px-3 py-1 text-[11px] font-semibold text-blue-800 mb-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                  Bureau of Internal Revenue • Revenue Region No. 7B East NCR
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                  Welcome to HRIS
                </h1>
                <p className="text-sm text-slate-500 mt-0.5">
                  Real-time workforce headcount, recruitment pipeline, training calendar, and regional milestones.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" icon={Plus} onClick={() => onNavigate('rsp-applicant-profile')}>
                New Applicant
              </Button>
              <Button icon={Plus} onClick={() => onNavigate('personnel-profile')}>
                Manage Personnel
              </Button>
            </div>
          </div>

          {/* Top 3 Bento Metric Cards (`Exam`, `Interview`, `Employee`) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {kpiCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="group rounded-2xl bg-white p-5 border border-zinc-200/80 shadow-card flex flex-col justify-between transition-all hover:border-zinc-300"
                >
                  <div className="flex items-start justify-between">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${card.tone}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(card.target)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
                    >
                      View
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-5">
                    <p className="text-3xl font-extrabold tracking-tight text-zinc-900 tabular-nums">
                      {card.count}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-zinc-800">{card.title}</p>
                    <p className="text-xs text-zinc-400">{card.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Main Bento Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Left 8 Columns */}
            <div className="xl:col-span-8 space-y-5">
              {/* Applicant Monthly Bar Chart + Gender Count */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <SectionCard
                  title="Count of Applicant per Month"
                  subtitle="6-month regional recruitment intake volume"
                  className="lg:col-span-7"
                >
                  <div className="grid grid-cols-6 gap-3 items-end h-44 pt-4">
                    {APPLICANT_MONTHLY_COUNTS.map((bar) => {
                      const heightPct = Math.max(16, Math.round((bar.count / maxApplicantBar) * 100));
                      return (
                        <div key={bar.month} className="flex flex-col items-center justify-end h-full gap-2 group">
                          <span className="text-xs font-bold text-zinc-700 tabular-nums">{bar.count}</span>
                          <div className="w-full bg-zinc-100 rounded-lg h-full flex items-end p-1">
                            <div
                              className="w-full rounded-md bg-[#0E4194] group-hover:bg-blue-500 transition-colors duration-200"
                              style={{ height: `${heightPct}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-semibold text-slate-400">{bar.month}</span>
                        </div>
                      );
                    })}
                  </div>
                </SectionCard>

                <SectionCard
                  title="Gender Count"
                  subtitle="Active workforce distribution"
                  className="lg:col-span-5"
                >
                  <div className="flex flex-col justify-between h-full space-y-5">
                    <div className="flex items-baseline justify-between">
                      <div>
                          <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
                            {activeEmployees.length}
                          </p>
                          <p className="text-xs text-slate-500">Total active personnel</p>
                      </div>
                      <Badge variant="info">Balanced</Badge>
                    </div>

                    {/* Sleek Segmented Ratio Bar */}
                    <div className="space-y-2">
                        <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100 p-0.5 gap-0.5">
                          <div
                            className="rounded-l-full bg-[#0E4194] transition-all"
                            style={{ width: `${malePct}%` }}
                          />
                          <div
                            className="rounded-r-full bg-sky-500 transition-all"
                            style={{ width: `${femalePct}%` }}
                          />
                        </div>
                          <div className="flex justify-between text-xs text-slate-500 tabular-nums">
                            <span>{malePct}% Male</span>
                            <span>{femalePct}% Female</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-1">
                              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                  <span className="h-2 w-2 rounded-full bg-[#0E4194]" />
                                  Male
                                </div>
                                <p className="mt-1 text-lg font-extrabold text-slate-900 tabular-nums">{maleCount}</p>
                              </div>
                                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                      <span className="h-2 w-2 rounded-full bg-sky-500" />
                                      Female
                                    </div>
                                    <p className="mt-1 text-lg font-extrabold text-slate-900 tabular-nums">{femaleCount}</p>
                                  </div>
                                </div>
                              </div>
                            </SectionCard>
                          </div>

                          {/* Birthdays Card */}
                          <SectionCard
                            title="Birthdays"
                            subtitle="Monthly personnel celebrants"
                            headerRight={<MonthSwitcher monthIndex={birthdayMonth} onChange={setBirthdayMonth} />}
                          >
                            {filteredBirthdays.length === 0 ? (
                                <div className="py-8 text-center text-xs font-medium text-slate-400">
                                  No birthdays scheduled for this month.
                                </div>
                                ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {filteredBirthdays.map((emp) => {
                                    const [yyyy, mm, dd] = emp.birth_date.split('-');
                                    return (
                                      <div
                                        key={emp.id}
                                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-slate-50/50 p-3.5 hover:bg-white transition-colors"
                                      >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0E4194] text-xs font-bold text-white">
                                              {emp.first_name[0]}
                                              {emp.surname[0]}
                                            </div>
                                            <div className="min-w-0">
                                              <p className="text-xs font-bold text-zinc-900 truncate">
                                                {emp.surname}, {emp.first_name}
                                              </p>
                                              <p className="text-[11px] text-zinc-500 truncate">{emp.position_title}</p>
                                            </div>
                                          </div>
                                          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-200/70 px-2.5 py-1 text-[11px] font-semibold text-amber-800 tabular-nums">
                                            <Cake className="h-3.5 w-3.5 text-amber-600" />
                                            {`${dd}/${mm}/${yyyy}`}
                                          </span>
                                        </div>
                                        );
                })}
                                      </div>
                                    )
                                  }
          </SectionCard>
                              </div>

        {/* Right 4 Columns: Holidays + Training For This Year */}
                            <div className="xl:col-span-4 space-y-5">
                              <SectionCard
                                title="Holidays"
                                subtitle="Official non-working & regional calendar"
                                headerRight={<MonthSwitcher monthIndex={holidayMonth} onChange={setHolidayMonth} />}
                              >
                                {filteredHolidays.length === 0 ? (
                                  <div className="py-8 text-center text-xs font-medium text-zinc-400">
                                    No holidays listed for this month.
                                  </div>
                                ) : (
                                  <div className="space-y-2.5">
                                    {filteredHolidays.map((h) => (
                                      <div
                                        key={h.id}
                                        className="flex items-center gap-3.5 rounded-xl border border-zinc-200/70 bg-zinc-50/60 p-3"
                                      >
                                        <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-white border border-zinc-200 shadow-sm">
                                          <span className="text-sm font-extrabold text-zinc-900 leading-none tabular-nums">
                                            {h.day}
                                          </span>
                                            <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-blue-600">
                                              {h.weekday}
                                            </span>
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-bold text-slate-900 truncate">{h.name}</p>
                                            <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                              <CalendarDays className="h-3 w-3 text-slate-400" />
                                              {h.time_range}
                                            </p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </SectionCard>

                              <SectionCard
                                title="Training For This Year"
                                subtitle="Scheduled L&D & RRSO batches"
                                headerRight={<BookOpenCheck className="h-4 w-4 text-blue-600" />}
                              >
                                <div className="space-y-3">
                                  {trainings.map((tr) => (
                                    <button
                                      key={tr.id}
                                      type="button"
                                      onClick={() => onNavigate('lnd-training-schedule')}
                                      className="w-full text-left rounded-xl border border-slate-200/80 bg-white p-3.5 hover:border-blue-500/60 hover:shadow-sm transition-all group"
                                    >
                                      <div className="flex items-center justify-between gap-2 mb-1.5">
                                        <Badge variant="info">{tr.rrso_no ?? 'L&D'}</Badge>
                                          <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                                            {tr.attendees_count} attendees
                                          </span>
                                      </div>
                                        <p className="text-xs font-bold text-slate-900 group-hover:text-blue-700 leading-snug">
                                          {tr.title}
                                        </p>
                                        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-zinc-500">
                                          <GraduationCap className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                                          <span className="truncate">{tr.date_time}</span>
                                        </div>
                                    </button>
                                  ))}
                                </div>
                              </SectionCard>
                            </div>
                        </div>
                      </div>
                      );
};
