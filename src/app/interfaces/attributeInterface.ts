export interface AttributeTag { 
    attributeTagId?: string | null;
    attributeType: string;
    applyTo?: string | null;
    tagName: string;
}

export interface AttributeProperty { 
    attributeTagId: string;
    attributeTagName?: string | null;
    attributeId?: string | null;
    attributeName: string;
    inputType: string;
    regex?: string | null;
    parentAttributeId?: string | null;
    parentAttributeName?: string | null;
    constraintMode?: string | null;
    isMandatoryInput?: boolean | null;
}

export interface AttributeValue { 
    attributeId: string;

    attributeValueId?: string | null;
    attributeValue: string;
    
    parentAttributeValueId?: string | null;
    parentAttributeValue?: string | null;
}