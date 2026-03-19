import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/src/lib/supabase'
import { STATE_LAWS, LetterType } from '@/src/lib/state-laws'

function formatDate(dateStr?: string): string {
  const d = dateStr ? new Date(dateStr) : new Date()
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

function getLetterTitle(type: LetterType): string {
  const titles: Record<LetterType, string> = {
    harassment: 'HARASSMENT AND STALKING',
    ip: 'INTELLECTUAL PROPERTY INFRINGEMENT',
    debt: 'UNLAWFUL DEBT COLLECTION PRACTICES',
    defamation: 'DEFAMATION AND FALSE STATEMENTS',
    trespass: 'TRESPASS AND UNAUTHORIZED ENTRY',
    contract: 'BREACH OF CONTRACT',
  }
  return titles[type]
}

function getLetterBody(type: LetterType, details: string, recipientName: string, deadlineDays: number): string[] {
  const bodies: Record<LetterType, string[]> = {
    harassment: [
      `This letter serves as formal notice that your continued harassment, stalking, and/or unwanted contact directed toward the undersigned constitutes actionable conduct under applicable state and federal law.`,
      `It has come to our attention that you have engaged in a pattern of harassing behavior including, but not limited to: ${details}`,
      `Your conduct has caused significant distress and interference with the undersigned's daily life, peace of mind, and personal security. Such behavior is prohibited by the statutes cited herein and may subject you to both civil liability and criminal prosecution.`,
      `YOU ARE HEREBY DEMANDED to immediately and permanently cease and desist from all forms of harassment, stalking, unwanted contact, intimidation, and any other conduct directed toward the undersigned or any member of their household.`,
      `This includes, without limitation: (a) all direct or indirect contact by any means; (b) any surveillance or monitoring activities; (c) any threats, intimidation, or menacing behavior; and (d) any contact through third parties on your behalf.`,
    ],
    ip: [
      `This letter serves as formal notice that you are infringing upon the intellectual property rights of the undersigned in violation of applicable federal and state law.`,
      `It has come to our attention that you have engaged in unauthorized use of intellectual property including: ${details}`,
      `Such infringement constitutes actionable conduct under the Lanham Act, the Copyright Act, and applicable state trade secret laws as cited herein. Your continued unauthorized use causes irreparable harm to the undersigned's business, reputation, and proprietary interests.`,
      `YOU ARE HEREBY DEMANDED to immediately cease and desist from all infringing activities, including but not limited to: (a) unauthorized use, reproduction, or distribution of protected intellectual property; (b) use of confusingly similar marks or trade names; (c) misappropriation of trade secrets or confidential information; and (d) any other infringing conduct.`,
      `You are further demanded to destroy all infringing materials in your possession, custody, or control, and to provide written confirmation of such destruction within the deadline stated herein.`,
    ],
    debt: [
      `This letter serves as formal notice that your debt collection activities constitute violations of applicable federal and state debt collection laws.`,
      `You have engaged in the following unlawful debt collection practices: ${details}`,
      `The above-described conduct violates the Fair Debt Collection Practices Act (15 U.S.C. § 1692 et seq.) and applicable state consumer protection statutes as cited herein. Such violations subject you to significant civil liability including statutory damages, actual damages, and attorney's fees.`,
      `YOU ARE HEREBY DEMANDED to immediately cease and desist from all unlawful debt collection activities, including but not limited to: (a) harassing or abusive communications; (b) false, deceptive, or misleading representations; (c) unfair or unconscionable collection means; and (d) contact at improper times or places.`,
      `Please be advised that pursuant to 15 U.S.C. § 1692c, you are hereby notified to cease all communication regarding the alleged debt except as permitted by law.`,
    ],
    defamation: [
      `This letter serves as formal notice that you have made and/or published false statements of fact about the undersigned which constitute actionable defamation under applicable law.`,
      `You have made or published the following false and defamatory statements: ${details}`,
      `The above-described statements are false, were made without privilege, and have caused significant harm to the undersigned's reputation, business relationships, and standing in the community. Such conduct constitutes libel and/or slander under applicable state law.`,
      `YOU ARE HEREBY DEMANDED to immediately: (a) cease and desist from making any further false statements about the undersigned; (b) retract and remove all false statements previously published or communicated; (c) issue a public retraction and apology; and (d) provide written confirmation of compliance within the deadline stated herein.`,
      `Failure to comply will result in legal action seeking actual damages, presumed damages, punitive damages, injunctive relief, and attorney's fees to the fullest extent permitted by law.`,
    ],
    trespass: [
      `This letter serves as formal notice that you have unlawfully entered and/or remain upon property owned or controlled by the undersigned without authorization, constituting civil and criminal trespass.`,
      `The following trespass has occurred: ${details}`,
      `Your unauthorized presence on the above-described property constitutes both a civil tort and a criminal offense under applicable state law as cited herein. Continued trespass may result in both civil damages and criminal prosecution.`,
      `YOU ARE HEREBY DEMANDED to immediately and permanently: (a) vacate and remain off all property owned or controlled by the undersigned; (b) remove any and all personal property placed upon the premises without authorization; (c) cease any interference with the undersigned's quiet enjoyment of their property; and (d) have no further contact with the undersigned regarding this property.`,
      `Be advised that law enforcement will be contacted and a criminal complaint will be filed if you continue to trespass upon the subject property.`,
    ],
    contract: [
      `This letter serves as formal notice that you are in material breach of your contractual obligations to the undersigned.`,
      `The following breaches of contract have occurred: ${details}`,
      `Your failure to perform your contractual obligations has caused and continues to cause significant harm and damages to the undersigned. Such breach entitles the undersigned to seek all available legal remedies including specific performance, compensatory damages, consequential damages, and attorney's fees.`,
      `YOU ARE HEREBY DEMANDED to: (a) immediately cure all existing breaches of contract; (b) fully perform all outstanding contractual obligations; (c) provide adequate assurance of future performance; and (d) compensate the undersigned for all damages caused by your breach.`,
      `This letter constitutes notice of breach as required under applicable contract law and serves as a condition precedent to any legal action. Please be advised that the undersigned reserves all rights and remedies available under the contract and at law.`,
    ],
  }
  return bodies[type]
}

export async function POST(req: NextRequest) {
  try {
    const { letter_id } = await req.json()

    if (!letter_id) {
      return NextResponse.json({ error: 'Missing letter_id' }, { status: 400 })
    }

    // Fetch letter from Supabase
    const { data: letter, error: dbError } = await supabaseAdmin
      .from('letters')
      .select('*')
      .eq('id', letter_id)
      .single()

    if (dbError || !letter) {
      return NextResponse.json({ error: 'Letter not found' }, { status: 404 })
    }

    if (letter.payment_status !== 'paid') {
      return NextResponse.json({ error: 'Payment not completed' }, { status: 403 })
    }

    const sender = letter.sender_info as any
    const recipient = letter.recipient_info as any
    const letterType = letter.letter_type as LetterType
    const stateCode = letter.state || sender?.state || 'CA'
    const stateLaws = STATE_LAWS[stateCode] || STATE_LAWS['CA']
    const statutes = stateLaws.statutes[letterType] || []
    const deadlineDays = letter.demand_deadline_days || 14

    // Import jsPDF dynamically for server-side use
    const { default: jsPDF } = await import('jspdf')
    const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'letter' })

    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const marginLeft = 72
    const marginRight = pageWidth - 72
    const contentWidth = marginRight - marginLeft
    let y = 72

    // Helper: add text with word wrap
    const addText = (text: string, x: number, yPos: number, options: {
      fontSize?: number
      fontStyle?: 'normal' | 'bold' | 'italic'
      align?: 'left' | 'center' | 'right'
      color?: [number, number, number]
      maxWidth?: number
    } = {}): number => {
      const {
        fontSize = 11,
        fontStyle = 'normal',
        align = 'left',
        color = [30, 30, 30],
        maxWidth = contentWidth,
      } = options

      doc.setFontSize(fontSize)
      doc.setFont('helvetica', fontStyle)
      doc.setTextColor(color[0], color[1], color[2])

      const lines = doc.splitTextToSize(text, maxWidth)
      const lineHeight = fontSize * 1.4

      // Check if we need a new page
      if (yPos + lines.length * lineHeight > pageHeight - 72) {
        doc.addPage()
        yPos = 72
      }

      doc.text(lines, x, yPos, { align })
      return yPos + lines.length * lineHeight
    }

    // Header - Law Office Style
    doc.setFillColor(15, 23, 42)
    doc.rect(0, 0, pageWidth, 8, 'F')

    y = addText('CEASE AND DESIST NOTICE', pageWidth / 2, y, {
      fontSize: 18,
      fontStyle: 'bold',
      align: 'center',
      color: [15, 23, 42],
    })
    y += 4
    y = addText('LEGAL DEMAND — CONFIDENTIAL', pageWidth / 2, y, {
      fontSize: 9,
      align: 'center',
      color: [100, 100, 100],
    })
    y += 20

    // Divider
    doc.setDrawColor(15, 23, 42)
    doc.setLineWidth(1)
    doc.line(marginLeft, y, marginRight, y)
    y += 20

    // Date
    const today = new Date()
    const dateStr = today.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    y = addText(dateStr, marginLeft, y, { fontSize: 11 })
    y += 16

    // Sender block
    y = addText(sender.name || '', marginLeft, y, { fontSize: 11, fontStyle: 'bold' })
    y = addText(sender.address || '', marginLeft, y, { fontSize: 11 })
    y = addText(`${sender.city || ''}, ${sender.state || ''} ${sender.zip || ''}`, marginLeft, y, { fontSize: 11 })
    if (sender.phone) y = addText(sender.phone, marginLeft, y, { fontSize: 11 })
    y = addText(sender.email || '', marginLeft, y, { fontSize: 11 })
    y += 16

    // Recipient block
    y = addText('VIA CERTIFIED MAIL & EMAIL', marginLeft, y, { fontSize: 9, fontStyle: 'bold', color: [100, 100, 100] })
    y += 6
    y = addText(recipient.name || '', marginLeft, y, { fontSize: 11, fontStyle: 'bold' })
    y = addText(recipient.address || '', marginLeft, y, { fontSize: 11 })
    y = addText(`${recipient.city || ''}, ${recipient.state || ''} ${recipient.zip || ''}`, marginLeft, y, { fontSize: 11 })
    y += 20

    // RE line
    y = addText(`RE: CEASE AND DESIST — ${getLetterTitle(letterType)}`, marginLeft, y, {
      fontSize: 12,
      fontStyle: 'bold',
      color: [15, 23, 42],
    })
    y += 16

    // Salutation
    y = addText(`Dear ${recipient.name || 'Sir/Madam'}:`, marginLeft, y, { fontSize: 11 })
    y += 12

    // Body paragraphs
    const bodyParagraphs = getLetterBody(letterType, letter.details || '', recipient.name || '', deadlineDays)
    for (const para of bodyParagraphs) {
      y = addText(para, marginLeft, y, { fontSize: 11, maxWidth: contentWidth })
      y += 12
    }

    // Legal citations
    y += 8
    y = addText('APPLICABLE LEGAL AUTHORITY', marginLeft, y, {
      fontSize: 11,
      fontStyle: 'bold',
      color: [15, 23, 42],
    })
    y += 8
    y = addText(`The following statutes of the State of ${stateLaws.state} and federal law apply to this matter:`, marginLeft, y, {
      fontSize: 11,
      maxWidth: contentWidth,
    })
    y += 8

    for (const statute of statutes) {
      y = addText(`• ${statute}`, marginLeft + 12, y, { fontSize: 10, maxWidth: contentWidth - 12 })
      y += 4
    }
    y += 8

    // Deadline
    const deadlineDate = new Date()
    deadlineDate.setDate(deadlineDate.getDate() + deadlineDays)
    const deadlineDateStr = deadlineDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

    y = addText(`RESPONSE DEADLINE: ${deadlineDateStr} (${deadlineDays} days from the date of this letter)`, marginLeft, y, {
      fontSize: 11,
      fontStyle: 'bold',
      color: [15, 23, 42],
      maxWidth: contentWidth,
    })
    y += 12

    // Consequences
    y = addText(
      `If you fail to comply with the demands set forth in this letter by the above deadline, the undersigned reserves the right to pursue all available legal remedies without further notice, including but not limited to: civil litigation seeking injunctive relief and monetary damages; referral to appropriate law enforcement authorities; and any other remedies available at law or in equity. The undersigned expressly reserves all rights and remedies.`,
      marginLeft, y, { fontSize: 11, maxWidth: contentWidth }
    )
    y += 16

    // Closing
    y = addText('Govern yourself accordingly.', marginLeft, y, { fontSize: 11 })
    y += 16
    y = addText('Sincerely,', marginLeft, y, { fontSize: 11 })
    y += 40

    // Signature line
    doc.setDrawColor(30, 30, 30)
    doc.setLineWidth(0.5)
    doc.line(marginLeft, y, marginLeft + 200, y)
    y += 14
    y = addText(sender.name || '', marginLeft, y, { fontSize: 11, fontStyle: 'bold' })
    if (sender.address) {
      y = addText(`${sender.city || ''}, ${sender.state || ''} ${sender.zip || ''}`, marginLeft, y, { fontSize: 10 })
    }
    if (sender.phone) y = addText(sender.phone, marginLeft, y, { fontSize: 10 })
    y = addText(sender.email || '', marginLeft, y, { fontSize: 10 })
    y += 20

    // Disclaimer
    doc.setDrawColor(200, 200, 200)
    doc.line(marginLeft, y, marginRight, y)
    y += 12
    y = addText(
      'DISCLAIMER: This document was prepared using CeaseMail, an automated document generation service. This letter is not legal advice and does not constitute the advice of a licensed attorney. For complex legal matters, consult a qualified attorney in your jurisdiction.',
      marginLeft, y, { fontSize: 8, color: [120, 120, 120], maxWidth: contentWidth }
    )

    // Generate PDF as base64
    const pdfBase64 = doc.output('datauristring')

    // Mark as generated
    await supabaseAdmin
      .from('letters')
      .update({ pdf_generated: true })
      .eq('id', letter_id)

    return NextResponse.json({ pdf: pdfBase64 })
  } catch (error) {
    console.error('PDF generation error:', error)
    return NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 })
  }
}
