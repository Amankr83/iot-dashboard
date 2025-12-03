import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabase = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        // Handle Multipart Form Data (File Upload)
        const contentType = req.headers.get('content-type') || ''
        if (contentType.includes('multipart/form-data')) {
            const formData = await req.formData()
            const file = formData.get('file') as File
            const meterId = formData.get('meterId') as string
            const timestamp = formData.get('timestamp') as string

            if (!file || !meterId) {
                throw new Error('Missing file or meterId')
            }

            // 1. Upload Image to Storage
            const fileExt = file.name.split('.').pop()
            const fileName = `${meterId}/${Date.now()}.${fileExt}`
            const { data: uploadData, error: uploadError } = await supabase
                .storage
                .from('meter-readings')
                .upload(fileName, file, {
                    contentType: file.type,
                    upsert: false
                })

            if (uploadError) throw uploadError

            // 2. Get Public URL
            const { data: { publicUrl } } = supabase
                .storage
                .from('meter-readings')
                .getPublicUrl(fileName)

            // 3. Insert Pending Reading
            const { error: readingError } = await supabase
                .from('readings')
                .insert([
                    {
                        meter_id: meterId,
                        value: 0, // Placeholder, marked as unverified
                        image_url: publicUrl,
                        timestamp: timestamp || new Date().toISOString(),
                        verified: false,
                        confidence: 0
                    }
                ])

            if (readingError) throw readingError

            return new Response(
                JSON.stringify({ success: true, message: 'Image uploaded and processing pending', imageUrl: publicUrl }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Handle JSON (Legacy/Simulation)
        else {
            const { meterId, value, timestamp } = await req.json()

            if (!meterId || value === undefined) {
                throw new Error('Missing meterId or value')
            }

            const { error: readingError } = await supabase
                .from('readings')
                .insert([
                    { meter_id: meterId, value, timestamp: timestamp || new Date().toISOString() }
                ])

            if (readingError) throw readingError

            return new Response(
                JSON.stringify({ success: true }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

    } catch (error) {
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
})
