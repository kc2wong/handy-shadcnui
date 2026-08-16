import { MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';

import { HuiButton } from '@/components/hui-button';
import { HuiButtonPanel } from '@/components/hui-button-panel';
import { HuiDivider } from '@/components/hui-divider';
import { useBreadcrumb } from '@/hooks/use-breadcrumb';
import { useDialog } from '@/hooks/use-dialog';
import { useSpinner } from '@/hooks/use-spinner';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { HandyShadcnUiProvider } from '@/providers/handy-shadcn-ui-provider';

import { HuiBreadcrumb } from './components/hui-breadcrumb';
import { HuiCheckbox } from './components/hui-checkbox';
import { HuiImageCarousel } from './components/hui-image-carousel';
import { HuiInputDate } from './components/hui-input-date';
import { HuiInputDropdown, type HuiInputDropdownOption } from './components/hui-input-dropdown';
import { HuiInputGroup } from './components/hui-input-group';
import { HuiInputMultiLangText, type MultiLangText } from './components/hui-input-multi-lang';
import { HuiInputNumber } from './components/hui-input-number';
import { HuiInputText } from './components/hui-input-text';
import { HuiInputTextArea } from './components/hui-input-textarea';
import { HuiInputTime, type HuiTime as Time } from './components/hui-input-time';
import { HuiRadioGroup, HuiRadio } from './components/hui-radio';
import { HuiSwitch } from './components/hui-switch';
import { HuiTabList, HuiTab } from './components/hui-tab';
import { HuiTable, HuiColumn } from './components/hui-table';
import { HuiTooltip } from './components/hui-tooltip';
import type { ThemeType } from './contexts/handy-shadcn-ui-context';
import { useTheme } from './hooks/use-theme';

const LABELS = {
  en: {
    main: 'Main',
    pageTitle: 'Employee Profile',
    // Settings
    theme: 'Theme',
    lightTheme: 'Light',
    darkTheme: 'Dark',
    kidsTheme: 'Kids',
    // Tabs
    personal: 'Personal',
    employment: 'Employment',
    workRecords: 'Work Records',
    // Personal
    fullName: 'Full Name',
    fullNameHint: 'Enter your legal name as it appears on your ID.',
    jobTitle: 'Job Title',
    gender: 'Gender',
    male: 'Male',
    female: 'Female',
    other: 'Other',
    birthDate: 'Date of Birth',
    age: 'Age',
    email: 'Email Address',
    emailHint: "We'll never share your email.",
    password: 'Password',
    streetAddress: 'Street Address',
    addressLine1: 'Line 1',
    addressLine2: 'Line 2 (Optional)',
    cityZip: 'City / Zip',
    city: 'City',
    zipCode: 'Zip Code',
    country: 'Country',
    biography: 'Biography',
    biographyHint: 'Tell us a bit about yourself (max 300 characters).',
    // Employment
    employeeId: 'Employee ID',
    department: 'Department',
    currentSalary: 'Current Salary',
    expectedSalary: 'Expected Salary',
    salaryFrom: 'From',
    salaryTo: 'To',
    joinDate: 'Join Date',
    shift: 'Shift',
    shiftStart: 'Start Time',
    shiftEnd: 'End Time',
    agreeTerms: 'I agree to the terms and conditions',
    receiveNotifications: 'Receive notifications',
    // Work records table headers
    recordId: 'ID',
    project: 'Project',
    role: 'Role',
    period: 'Period',
    status: 'Status',
    // Table pagination
    tablePageSize: 'Rows :',
    tableNoData: 'No data found',
    tablePageRange: '{{from}}–{{to}} of {{total}}',
    tableNext: 'Next',
    tableNextN: 'Next {{n}}',
    tablePrev: 'Prev',
    tablePrevN: 'Prev {{n}}',
    // Carousel
    carouselAutoplay: 'Autoplay',
    carouselNext: 'Next',
    carouselPrev: 'Previous',
    // Multi-lang field language names
    languages: ['English', '繁體中文'] as string[],
    // Buttons
    cancel: 'Cancel',
    cancelHint: 'Discard your changes',
    save: 'Save',
    saveHint: 'Save your changes',
    confirmCancelTitle: 'Confirm Cancel',
    confirmCancelMsg: 'Are you sure you want to discard your changes?',
    yes: 'Yes',
  },
  'zh-TW': {
    main: '主目錄',
    pageTitle: '員工個人資料',
    // Settings
    theme: '主題',
    lightTheme: '淺色',
    darkTheme: '深色',
    kidsTheme: '兒童',
    // Tabs
    personal: '個人資料',
    employment: '職業資訊',
    interests: '興趣愛好',
    workRecords: '工作記錄',
    // Personal
    fullName: '全名',
    fullNameHint: '請輸入與身份證一致的全名。',
    jobTitle: '職位',
    gender: '性別',
    male: '男',
    female: '女',
    other: '其他',
    birthDate: '出生日期',
    age: '年齡',
    email: '電子郵件',
    emailHint: '我們不會分享您的電子郵件。',
    password: '密碼',
    streetAddress: '街道地址',
    addressLine1: '地址一',
    addressLine2: '地址二（選填）',
    cityZip: '城市 / 郵遞區號',
    city: '城市',
    zipCode: '郵遞區號',
    country: '國家',
    biography: '個人簡介',
    biographyHint: '簡單介紹一下自己（最多 300 字）。',
    // Employment
    employeeId: '員工編號',
    department: '部門',
    currentSalary: '目前薪資',
    expectedSalary: '期望薪資',
    salaryFrom: '最低',
    salaryTo: '最高',
    joinDate: '入職日期',
    shift: '班次',
    shiftStart: '開始時間',
    shiftEnd: '結束時間',
    agreeTerms: '我同意條款及細則',
    receiveNotifications: '接收通知',
    // Work records table headers
    recordId: '編號',
    project: '項目',
    role: '角色',
    period: '時間',
    status: '狀態',
    // Table pagination
    tablePageSize: '每頁行數 ：',
    tableNoData: '沒有資料',
    tablePageRange: '第 {{from}}–{{to}} 筆，共 {{total}} 筆',
    tableNext: '下一頁',
    tableNextN: '後 {{n}} 頁',
    tablePrev: '上一頁',
    tablePrevN: '前 {{n}} 頁',
    // Carousel
    carouselAutoplay: '自動播放',
    carouselNext: '下一張',
    carouselPrev: '上一張',
    // Multi-lang field language names
    languages: ['English', '繁體中文'] as string[],
    // Buttons
    cancel: '取消',
    cancelHint: '捨棄所做的更改',
    save: '儲存',
    saveHint: '儲存所做的更改',
    confirmCancelTitle: '確認取消',
    confirmCancelMsg: '您確定要捨棄所做的更改嗎？',
    yes: '確定',
  },
} as const;

type Lang = keyof typeof LABELS;

type WorkRecord = {
  id: string;
  project: string;
  role: string;
  period: string;
  status: string;
};

const workRecords: WorkRecord[] = [
  {
    id: 'WR-001',
    period: '2021 Q1 – Q4',
    project: 'Core Platform',
    role: 'Engineer',
    status: 'completed',
  },
  {
    id: 'WR-002',
    period: '2022 Q1 – Q2',
    project: 'Mobile App v2',
    role: 'Lead Engineer',
    status: 'completed',
  },
  {
    id: 'WR-003',
    period: '2022 Q3 – 2023 Q1',
    project: 'Data Pipeline',
    role: 'Tech Lead',
    status: 'completed',
  },
  {
    id: 'WR-004',
    period: '2023 Q2 – Q4',
    project: 'AI Dashboard',
    role: 'Principal Eng.',
    status: 'completed',
  },
  {
    id: 'WR-005',
    period: '2024 Q1 – present',
    project: 'Cloud Migration',
    role: 'Architect',
    status: 'active',
  },
];

const profileImages = [
  'https://picsum.photos/seed/profile-hk1/800/320',
  'https://picsum.photos/seed/profile-hk2/800/320',
  'https://picsum.photos/seed/profile-hk3/800/320',
];

function MainContent() {
  const [lang, setLang] = useState<Lang>('en');
  const t = LABELS[lang];
  const dialog = useDialog();
  const theme = useTheme();
  const spinner = useSpinner();
  const toast = useToast();
  const breadcrumb = useBreadcrumb();
  const [activeTab, setActiveTab] = useState<'personal' | 'employment' | 'workRecords'>('personal');

  useEffect(() => {
    const tabLabels: Record<string, string> = {
      employment: t.employment,
      personal: t.personal,
      workRecords: t.workRecords,
    };

    breadcrumb.start({ label: () => t.main, tag: 'main' });
    breadcrumb.append({ label: () => t.pageTitle, tag: 'root' });
    breadcrumb.append({ label: () => tabLabels[activeTab] ?? activeTab, tag: activeTab });
    // breadcrumb's start/append are recreated every render — only re-sync when lang/tab change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, activeTab]);

  const [formData, setFormData] = useState({
    fullName: null as string | null,
    jobTitle: null as MultiLangText | null,
    gender: 'other',
    birthDate: null as Date | null,
    age: null as number | null,
    email: null as string | null,
    password: null as string | null,
    addrLine1: null as string | null,
    addrLine2: null as string | null,
    city: null as string | null,
    zipCode: null as string | null,
    country: null as string | null,
    biography: null as string | null,
    employeeId: 'EMP-20240001' as string | null,
    department: null as string | null,
    currentSalary: null as number | null,
    salaryFrom: null as number | null,
    salaryTo: null as number | null,
    joinDate: null as Date | null,
    shiftStart: null as Time | null,
    shiftEnd: null as Time | null,
    agreeTerms: false,
    receiveNotifications: true,
  });

  const set =
    <K extends keyof typeof formData>(key: K) =>
    (value: (typeof formData)[K]) =>
      setFormData((prev) => ({ ...prev, [key]: value }));

  const countryOptions: HuiInputDropdownOption[] = [
    { group: 'Asia', text: 'China', value: 'cn' },
    { group: 'Asia', text: 'Hong Kong', value: 'hk' },
    { group: 'Asia', text: 'Japan', value: 'jp' },
    { group: 'Asia', text: 'Singapore', value: 'sg' },
    { group: 'Asia', text: 'South Korea', value: 'kr' },
    { group: 'Asia', text: 'Taiwan', value: 'tw' },
    { group: 'Europe', text: 'France', value: 'fr' },
    { disabled: true, group: 'Europe', text: 'Germany', value: 'de' },
    { group: 'Europe', text: 'United Kingdom', value: 'gb' },
    { group: 'North America', text: 'Canada', value: 'ca' },
    { group: 'North America', text: 'United States', value: 'us' },
    { group: 'Oceania', text: 'Australia', value: 'au' },
  ];

  const departmentOptions: HuiInputDropdownOption[] = [
    { text: 'Design', value: 'design' },
    { text: 'Engineering', value: 'engineering' },
    { text: 'Finance', value: 'finance' },
    { text: 'Human Resources', value: 'hr' },
    { text: 'Legal', value: 'legal' },
    { text: 'Marketing', value: 'marketing' },
    { text: 'Operations', value: 'operations' },
    { text: 'Product', value: 'product' },
  ];

  return (
    <div className="flex min-h-svh justify-center p-6">
      <div className="flex w-full max-w-3xl min-w-0 flex-col gap-4 text-sm leading-loose">
        <HuiBreadcrumb />

        <h2 className="text-2xl font-semibold text-primary">{t.pageTitle}</h2>

        {/* Settings bar */}
        <div className="flex w-full flex-col items-start gap-4 rounded-md bg-muted/40 p-3">
          <HuiRadioGroup
            label={t.theme}
            layout="vertical"
            noMessage
            onChange={(data) => theme.switchTheme(data as ThemeType)}
            value={theme.currentTheme}
          >
            <HuiRadio label={t.lightTheme} value="light" />
            <HuiRadio label={t.darkTheme} value="dark" />
            <HuiRadio label={t.kidsTheme} value="custom" />
          </HuiRadioGroup>

          <HuiSwitch
            checked={lang === 'zh-TW'}
            label="EN / 繁中"
            onChange={(checked) => setLang(checked ? 'zh-TW' : 'en')}
          />
        </div>

        <HuiDivider />

        <HuiTabList<'personal' | 'employment' | 'workRecords'>
          onTabSelect={(data) => setActiveTab(data.value)}
          selectedValue={activeTab}
        >
          <HuiTab name={t.personal} value="personal">
            <div className="mt-4 flex flex-col gap-4">
              <div>
                <HuiImageCarousel
                  images={profileImages}
                  langLabel={{
                    autoplay: t.carouselAutoplay,
                    next: t.carouselNext,
                    previous: t.carouselPrev,
                  }}
                />
              </div>
              <div>
                <HuiInputText
                  hint={t.fullNameHint}
                  label={t.fullName}
                  onChange={set('fullName')}
                  placeholder={t.fullName}
                  required
                  value={formData.fullName}
                />
              </div>
              <div>
                <HuiInputMultiLangText
                  label={t.jobTitle}
                  langLabel={{ languages: t.languages }}
                  onChange={set('jobTitle')}
                  placeholder={t.jobTitle}
                  value={formData.jobTitle}
                />
              </div>
              <div>
                <HuiRadioGroup
                  label={t.gender}
                  labelWidth="quarter"
                  layout="horizontal"
                  onChange={(value) => {
                    setFormData((prev) => ({ ...prev, gender: value }));
                  }}
                  required
                  value={formData.gender}
                >
                  <HuiRadio label={t.male} value="male" />
                  <HuiRadio label={t.female} value="female" />
                  <HuiRadio label={t.other} value="other" />
                </HuiRadioGroup>
              </div>
              <div>
                <HuiInputGroup
                  items={[
                    {
                      element: (
                        <HuiInputDate
                          label={t.birthDate}
                          onChange={(d) =>
                            setFormData((prev) => ({ ...prev, birthDate: d ?? null }))
                          }
                          placeholder={t.birthDate}
                          value={formData.birthDate}
                        />
                      ),
                      weight: 2,
                    },
                    {
                      element: (
                        <HuiInputNumber
                          allowNegative={false}
                          label={t.age}
                          max={120}
                          min={16}
                          onChange={set('age')}
                          placeholder={t.age}
                          precision={0}
                          value={formData.age}
                        />
                      ),
                      weight: 1,
                    },
                  ]}
                  label={`${t.birthDate} / ${t.age}`}
                />
              </div>
              <div>
                <HuiInputText
                  hint={t.emailHint}
                  label={t.email}
                  onChange={set('email')}
                  placeholder="name@company.com"
                  type="email"
                  value={formData.email}
                />
              </div>
              <div>
                <HuiInputText
                  errorMessage="Oh no!"
                  label={t.password}
                  onChange={set('password')}
                  placeholder="••••••••"
                  type="password"
                  value={formData.password}
                />
              </div>
              <div>
                <HuiInputGroup
                  items={[
                    {
                      element: (
                        <HuiInputText
                          onChange={set('addrLine1')}
                          placeholder={t.addressLine1}
                          value={formData.addrLine1}
                        />
                      ),
                    },
                    {
                      element: (
                        <HuiInputText
                          onChange={set('addrLine2')}
                          placeholder={t.addressLine2}
                          value={formData.addrLine2}
                        />
                      ),
                    },
                  ]}
                  label={t.streetAddress}
                />
              </div>
              <div>
                <HuiInputGroup
                  items={[
                    {
                      element: (
                        <HuiInputText
                          contentBefore={<MapPin className="h-4 w-4 text-muted-foreground" />}
                          onChange={set('city')}
                          placeholder={t.city}
                          value={formData.city}
                        />
                      ),
                      weight: 2,
                    },
                    {
                      element: (
                        <HuiInputText
                          onChange={set('zipCode')}
                          placeholder={t.zipCode}
                          value={formData.zipCode}
                        />
                      ),
                      weight: 1,
                    },
                  ]}
                  label={t.cityZip}
                />
              </div>
              <div>
                <HuiInputDropdown
                  label={t.country}
                  onChange={(val) =>
                    setFormData((prev) => ({ ...prev, country: val as string | null }))
                  }
                  options={countryOptions}
                  placeholder={t.country}
                  value={formData.country}
                />
              </div>
              <div>
                <HuiInputTextArea
                  hint={t.biographyHint}
                  label={t.biography}
                  maxLength={300}
                  onChange={set('biography')}
                  value={formData.biography}
                />
              </div>
            </div>
          </HuiTab>
          <HuiTab name={t.employment} value="employment">
            <div className="mt-4 flex flex-col gap-4">
              <div>
                <HuiInputText
                  label={t.employeeId}
                  onChange={set('employeeId')}
                  readOnly
                  value={formData.employeeId}
                />
              </div>
              <div>
                <HuiInputDropdown
                  label={t.department}
                  onChange={(val) =>
                    setFormData((prev) => ({ ...prev, department: val as string | null }))
                  }
                  options={departmentOptions}
                  placeholder={t.department}
                  value={formData.department}
                />
              </div>
              <div>
                <HuiInputNumber
                  allowNegative={false}
                  formatter={(v) => `$ ${v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`}
                  label={t.currentSalary}
                  min={0}
                  onChange={set('currentSalary')}
                  placeholder={t.currentSalary}
                  precision={0}
                  step={1000}
                  value={formData.currentSalary}
                />
              </div>
              <div>
                <HuiInputGroup
                  hint="Annual salary expectation"
                  items={[
                    {
                      element: (
                        <HuiInputNumber
                          allowNegative={false}
                          onChange={set('salaryFrom')}
                          placeholder={t.salaryFrom}
                          precision={0}
                          value={formData.salaryFrom}
                        />
                      ),
                    },
                    {
                      element: (
                        <HuiInputNumber
                          allowNegative={false}
                          onChange={set('salaryTo')}
                          placeholder={t.salaryTo}
                          precision={0}
                          value={formData.salaryTo}
                        />
                      ),
                    },
                  ]}
                  label={t.expectedSalary}
                />
              </div>
              <div>
                <HuiInputDate
                  label={t.joinDate}
                  onChange={(d) => setFormData((prev) => ({ ...prev, joinDate: d ?? null }))}
                  placeholder={t.joinDate}
                  required
                  value={formData.joinDate}
                />
              </div>
              <div>
                <HuiInputGroup
                  items={[
                    {
                      element: (
                        <HuiInputTime
                          in24HourFormat={false}
                          onChange={set('shiftStart')}
                          placeholder={t.shiftStart}
                          value={formData.shiftStart}
                          withSeconds={true}
                        />
                      ),
                    },
                    {
                      element: (
                        <HuiInputTime
                          onChange={set('shiftEnd')}
                          placeholder={t.shiftEnd}
                          value={formData.shiftEnd}
                        />
                      ),
                    },
                  ]}
                  label={t.shift}
                />
              </div>
              <div>
                <HuiCheckbox
                  checked={formData.agreeTerms}
                  label={t.agreeTerms}
                  onChange={set('agreeTerms')}
                />
              </div>
              <div>
                <HuiSwitch
                  checked={formData.receiveNotifications}
                  label={t.receiveNotifications}
                  onChange={set('receiveNotifications')}
                />
              </div>
            </div>
          </HuiTab>
          <HuiTab name={t.workRecords} value="workRecords">
            <div className="mt-4">
              <HuiTable
                data={workRecords}
                langLabel={{
                  noData: t.tableNoData,
                  pageRange: t.tablePageRange,
                  pageSize: t.tablePageSize,
                  paginationBar: {
                    next: t.tableNext,
                    nextN: t.tableNextN,
                    previous: t.tablePrev,
                    previousN: t.tablePrevN,
                  },
                }}
                pagination={{
                  offset: 0,
                  pageSize: 10,
                  pageSizeOption: [5, 10, 20],
                  position: 'bottom',
                  totalRecord: workRecords.length,
                }}
                width={{ minWidth: '900px' }}
              >
                <HuiColumn field="id" header={t.recordId} style={{ width: '10%' }} />
                <HuiColumn field="project" header={t.project} sortable style={{ width: '40%' }} />
                <HuiColumn field="role" header={t.role} style={{ width: '20%' }} />
                <HuiColumn field="period" header={t.period} style={{ width: '20%' }} />
                <HuiColumn
                  builder={(value) => (
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-xs font-medium',
                        value === 'active'
                          ? 'bg-primary/15 text-primary'
                          : 'bg-muted text-muted-foreground'
                      )}
                    >
                      {String(value)}
                    </span>
                  )}
                  field="status"
                  header={t.status}
                  style={{ width: '10%' }}
                />
              </HuiTable>
            </div>
          </HuiTab>
        </HuiTabList>

        <HuiDivider />

        {/* Action buttons */}
        <HuiButtonPanel alignItems="right">
          <HuiTooltip text={t.cancelHint}>
            <HuiButton
              appearance="secondary"
              onClick={() => {
                dialog.openDialog({
                  content: t.confirmCancelMsg,
                  primaryButton: { action: () => {}, label: t.yes },
                  title: t.confirmCancelTitle,
                });
              }}
            >
              {t.cancel}
            </HuiButton>
          </HuiTooltip>
          <HuiTooltip text={t.saveHint}>
            <HuiButton
              appearance="primary"
              onClick={() => {
                spinner.show();
                setTimeout(() => {
                  spinner.hide();
                  toast.success('Profile saved successfully!');
                }, 1500);
              }}
            >
              {t.save}
            </HuiButton>
          </HuiTooltip>
        </HuiButtonPanel>
      </div>
    </div>
  );
}

export function App() {
  return (
    <HandyShadcnUiProvider
      loggerConfig={{
        logMessage: (message, level) => {
          // eslint-disable-next-line no-console -- demo logger implementation
          console.log(`[${level.toUpperCase()}] ${message}`);
        },
      }}
      mobileBreakpoint={600}
    >
      <MainContent />
    </HandyShadcnUiProvider>
  );
}

export default App;
