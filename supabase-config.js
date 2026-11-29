// =============================================
// Supabase 접속 정보
// Supabase 대시보드 > Project Settings > API 에서 확인하세요.
//  - SUPABASE_URL      : Project URL
//  - SUPABASE_ANON_KEY : anon (publishable) 키
// ⚠️ service_role (secret) 키는 절대 여기에 넣지 마세요!
// =============================================
const SUPABASE_URL = "https://hhprlursychzadhwugfp.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_Qwu_iRZD5LtIheBcxLpTLA_tUSg0pYW";

// CDN으로 불러온 supabase 라이브러리로 클라이언트 생성
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 퀴즈 공통 설정
const QUIZ_TITLE = "중3 영문법 퀴즈 – whether / if";
const STUDENT_ID_LENGTH = 5; // 학번 자릿수 (예: 30101)
