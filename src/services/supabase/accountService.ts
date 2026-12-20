import { supabase } from "@/services/supabase/supabase";

export async function requestPasswordResetEmail(email: string): Promise<void> {
	const { error } = await supabase.auth.resetPasswordForEmail(email);
	if (error) throw error;
}

export async function deleteCurrentUserAccount(): Promise<void> {
	const { error } = await supabase.rpc("delete_user");
	if (error) throw error;
}