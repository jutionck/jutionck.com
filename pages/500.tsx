import HttpError from './_error';

export default function ServerError() {
  return <HttpError statusCode={500} />;
}
