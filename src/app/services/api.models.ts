export interface ScriptRequest {
    new_coupon_code?: string;
    new_coupon_descr_placeholder?: string;
    new_coupon_start_date?: string;
    new_coupon_end_date?: string;
    new_coupon_threshold?: string;
    new_coupon_discount?: string;
    new_coupon_pref_only?: boolean;
    new_coupon_trend_factor?: string;
    new_coupon_trend_notes?: string;
    model_coupon_code?: string;
    model_start_date?: string;
    model_end_date?: string;
    model_threshold?: string;
    model_cap?: string;
    model_coupon_pref_only?: boolean;
    model_coupon_email_only?: boolean;
}