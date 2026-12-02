'use client'

import { useState } from 'react'
import { createClient } from '@supabase/supabase-js'

const defaultFields = [
  { name: 'username', label: '아이디', autoComplete: 'username', minLength: 3, maxLength: 20, pattern: '[A-Za-z0-9_]{3,20}', autoCapitalize: 'none', spellCheck: false, hint: '영문, 숫자, 밑줄로 3~20자' },
  { name: 'full_name', label: '이름', autoComplete: 'name', maxLength: 100 },
  { name: 'email', label: '이메일', type: 'email', autoComplete: 'email' },
  { name: 'password', label: '비밀번호', type: 'password', autoComplete: 'new-password', minLength: 8, hint: '8자 이상' },
  { name: 'address', label: '주소', autoComplete: 'street-address', rows: 3, maxLength: 500 },
]

const memberFields = [
  defaultFields[0],
  { ...defaultFields[1], label: '회원명' },
  { ...defaultFields[3], label: '패스워드' },
  defaultFields[4],
  defaultFields[2],
]

let supabase

export default function SignupForm({ variant }) {
  const fields = variant === 'member' ? memberFields : defaultFields
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting || successMessage) return

    const form = event.currentTarget
    const values = new FormData(form)
    const username = values.get('username').trim().toLowerCase()
    const fullName = values.get('full_name').trim()
    const email = values.get('email').trim()
    const password = values.get('password')
    const address = values.get('address').trim()

    setErrorMessage('')
    if (!fullName || !address) {
      setErrorMessage('이름과 주소를 입력해 주세요.')
      return
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    if (!url || !key || url.includes('YOUR_PROJECT_REF') || key === 'YOUR_PUBLISHABLE_KEY') {
      setErrorMessage('Supabase 연결 설정을 확인해 주세요.')
      return
    }

    setSubmitting(true)
    try {
      supabase ??= createClient(url, key)
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
            full_name: fullName,
            address,
            ...(variant === 'member' ? { signup_source: 'test1' } : {}),
          },
        },
      })

      if (error) {
        setErrorMessage(
          error.code === 'weak_password'
            ? '비밀번호를 더 길거나 복잡하게 설정해 주세요.'
            : '회원가입에 실패했어요. 입력 내용을 확인하거나 다른 아이디로 다시 시도해 주세요.',
        )
        return
      }

      form.reset()
      setSuccessMessage(
        data.session
          ? '회원가입이 완료되었어요.'
          : '입력한 이메일의 받은편지함에서 인증 메일을 확인해 주세요.',
      )
    } catch {
      setErrorMessage('연결에 실패했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="signup">
      <h1>회원가입</h1>
      <form onSubmit={handleSubmit} aria-busy={submitting}>
        <fieldset disabled={submitting || Boolean(successMessage)}>
          <legend className="sr-only">가입 정보</legend>
          {fields.map(({ name, label, hint, ...attributes }) => {
            const Field = name === 'address' ? 'textarea' : 'input'
            return (
              <div className="field" key={name}>
                <label htmlFor={name}>{label}</label>
                <Field
                  {...attributes}
                  id={name}
                  name={name}
                  aria-describedby={hint ? name + '-hint' : undefined}
                  required
                />
                {hint && <small id={name + '-hint'}>{hint}</small>}
              </div>
            )
          })}
          <button type="submit">{submitting ? '가입 중…' : '가입하기'}</button>
        </fieldset>
      </form>
      {errorMessage && <p className="error" role="alert">{errorMessage}</p>}
      {successMessage && <p className="success" role="status">{successMessage}</p>}
    </main>
  )
}
