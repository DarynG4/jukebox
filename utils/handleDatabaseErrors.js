const postgresErrorMap = {
  23505: {
    status: 409,
    message: "That value already exists. Please use a different one.",
  },
  23502: {
    status: 400,
    message: "Please fill out all required fields.",
  },
  23503: {
    status: 400,
    message: "The referenced resource does not exist.",
  },
  "22P02": {
    status: 400,
    message: "Invalid data format provided.",
  },
  "42P01": {
    status: 500,
    message: "Something went wrong. Please try again later.",
  },
  53300: {
    status: 503,
    message: "Service temporarily unavailable. Please try again later.",
  },
};

export default function handleDatabaseErrors(error, response) {
  // always log full error server-side only
  console.error("Database error:", error);

  const knownError = postgresErrorMap[error.code];
  // look up the pg error code in the postgresErrorMap

  if (knownError) {
    return response.status(knownError.status).json({
      message: knownError.message,
    });
  }

  // unknown error — default to 500
  return response.status(500).json({
    message: "Something went wrong. Please try again later.",
  });
}
