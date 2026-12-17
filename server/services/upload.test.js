process.env.NODE_ENV = 'test';
process.env.AWS_S3_BUCKET = 'techhq-test-bucket';
process.env.AWS_REGION = 'us-east-1';
process.env.AWS_ACCESS_KEY_ID = 'test-access-key';
process.env.AWS_SECRET_ACCESS_KEY = 'test-secret-key';
process.env.R2_BUCKET = 'techhq-test-bucket';
process.env.R2_REGION = 'us-east-1';
process.env.R2_ACCESS_KEY_ID = 'test-access-key';
process.env.R2_SECRET_ACCESS_KEY = 'test-secret-key';

const mockSend = jest.fn().mockResolvedValue({});

jest.mock('@aws-sdk/client-s3', () => ({
  S3Client: jest.fn().mockImplementation(() => ({ send: mockSend })),
  GetObjectCommand: jest.fn().mockImplementation(input => input),
  PutObjectCommand: jest.fn().mockImplementation(input => input)
}));

jest.mock('@aws-sdk/s3-request-presigner', () => ({
  getSignedUrl: jest.fn(async (client, command) => `https://cdn.test/${command.Key}`)
}));

const { PutObjectCommand } = require('@aws-sdk/client-s3');
const uploadRouter = require('./upload');

describe('S3 upload service', () => {
  test('uploads through the v3 client and returns a signed URL', async () => {
    const result = await uploadRouter.uploadFileToS3(
      Buffer.from('image bytes'),
      'hero image.png',
      'image/png',
      'images'
    );

    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(PutObjectCommand).toHaveBeenCalledWith(expect.objectContaining({
      Bucket: 'techhq-test-bucket',
      ContentType: 'image/png',
      Body: expect.any(Buffer)
    }));
    expect(result.key).toMatch(/^uploads\/images\/.*hero-image\.png$/);
    expect(result.url).toMatch(/^https:\/\/cdn\.test\/uploads\/images\//);
  });
});
