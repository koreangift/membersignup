# membersignup

Next.js와 Supabase Auth로 만든 회원가입 화면입니다. 아이디, 이름, 이메일, 비밀번호, 주소를 입력합니다. 로그인은 이메일과 비밀번호를 사용하는 구성을 전제로 합니다.

## 로컬 실행

1. Node.js 22 이상에서 `npm install`을 실행합니다.
2. Supabase SQL Editor에서 [가입 SQL](supabase/signup.sql)을 한 번 실행합니다. 이미 같은 테이블과 트리거를 만들었다면 이 단계는 건너뜁니다.
3. `.env.example`을 `.env.local`로 복사한 뒤 Supabase 프로젝트 URL과 Publishable key를 입력합니다.
4. `npm run dev`를 실행하고 [회원가입 페이지](http://localhost:3000/signup)를 엽니다.

이메일 인증을 사용하는 경우 Supabase의 Authentication URL Configuration에서 Site URL을 앱 주소로 설정합니다. Supabase Auth가 이메일과 비밀번호를 관리하며, 가입 트리거가 아이디, 이름, 주소를 프로필에 저장합니다. 로그인한 회원은 자신의 프로필만 조회할 수 있습니다.
