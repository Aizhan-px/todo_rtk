export type FieldError = {
  error: string
  field: string
}

export type BaseResponse<T = {}> = {
  data: T
  resultCode: number
  messages: string[]
  fieldsErrors: FieldError[]
  putAfterItemId: string | null
}

export type RequestStatus = "idle" | "loading" | "succeeded" | "failed"
