import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/src/lib/stripe'
import { supabaseAdmin } from '@/src/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { letterType, senderInfo, recipientInfo, details, incidentDate, deadlineDays } = body

    if (!letterType || !senderInfo || !recipientInfo || !details) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Insert letter into Supabase
    const { data: letter, error: dbError } = await supabaseAdmin
      .from('letters')
      .insert({
        user_email: senderInfo.email,
        letter_type: letterType,
        sender_info: senderInfo,
        recipient_info: recipientInfo,
        details,
        state: senderInfo.state,
        demand_deadline_days: deadlineDays || 14,
        payment_status: 'pending',
        pdf_generated: false,
      })
      .select()
      .single()

    if (dbError || !letter) {
      console.error('Supabase error:', dbError)
      return NextResponse.json({ error: 'Failed to save letter' }, { status: 500 })
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Cease & Desist Letter',
              description: `Professional ${letterType} cease & desist letter with state-specific citations`,
            },
            unit_amount: 2900, // $29.00
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${appUrl}/letter/${letter.id}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/create`,
      customer_email: senderInfo.email,
      metadata: {
        letter_id: letter.id,
      },
    })

    // Update letter with session ID
    await supabaseAdmin
      .from('letters')
      .update({ stripe_session_id: session.id })
      .eq('id', letter.id)

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('Checkout error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
