// ============================================
// Form Validators
// ============================================

export function required(value) {
    if (!value || (typeof value === 'string' && !value.trim())) {
        return 'This field is required';
    }
    return null;
}

export function email(value) {
    if (!value) return null;
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(value)) return 'Enter a valid email address';
    return null;
}

export function minLength(min) {
    return (value) => {
        if (!value) return null;
        if (value.length < min) return `Must be at least ${min} characters`;
        return null;
    };
}

export function maxFileSize(maxMB) {
    return (file) => {
        if (!file) return null;
        if (file.size > maxMB * 1024 * 1024) return `File must be under ${maxMB}MB`;
        return null;
    };
}

export function validateForm(fields, values) {
    const errors = {};
    let isValid = true;

    for (const [name, validators] of Object.entries(fields)) {
        for (const validator of validators) {
            const error = validator(values[name]);
            if (error) {
                errors[name] = error;
                isValid = false;
                break;
            }
        }
    }

    return { errors, isValid };
}
