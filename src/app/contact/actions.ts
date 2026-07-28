'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'

export async function submitContactForm(prevState: any, formData: FormData) {
  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const subject = formData.get('subject') as string
  const message = formData.get('message') as string

  if (!name || !email || !message) {
    return { success: false, error: 'Name, Email, and Message are required fields.' }
  }

  try {
    const payload = await getPayload({ config })
    
    await payload.create({
      collection: 'contact-submissions',
      data: {
        name,
        email,
        subject: subject || 'General Query',
        message,
      },
    })

    return { success: true, error: null }
  } catch (error: any) {
    console.error('Failed to submit contact form:', error)
    return { success: false, error: error.message || 'An unexpected error occurred. Please try again.' }
  }
}
