const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { fixOpenAIImageSize, buildGeminiImageConfig } = require('../src/services/imageClient');

describe('fixOpenAIImageSize for legacy Yinzi gpt-image models', () => {
  it('maps project aspect ratios to supported GPT Image sizes', () => {
    assert.equal(fixOpenAIImageSize('2560x1440'), '1536x1024');
    assert.equal(fixOpenAIImageSize('1440x2560'), '1024x1536');
    assert.equal(fixOpenAIImageSize('1920x1920'), '1024x1024');
  });
});

describe('buildGeminiImageConfig 原生 Gemini 1K / 2K / 4K 分档契约', () => {
  it('显式请求 4K（标签或 >=3000 长边像素）时正确下发 imageSize=4K，不再被压降成 2K', () => {
    assert.deepEqual(buildGeminiImageConfig('16:9', 'gemini-3-pro-image-preview', '4K'), {
      aspectRatio: '16:9',
      imageSize: '4K',
    });
    assert.deepEqual(buildGeminiImageConfig('1:1', 'gemini-3.1-flash-image-preview', '4k'), {
      aspectRatio: '1:1',
      imageSize: '4K',
    });
    assert.deepEqual(buildGeminiImageConfig('16:9', 'gemini-3-pro-image-preview', '3840x2160'), {
      aspectRatio: '16:9',
      imageSize: '4K',
    });
    assert.deepEqual(buildGeminiImageConfig('9:16', 'gemini-3-pro-image-preview', '2304x4096'), {
      aspectRatio: '9:16',
      imageSize: '4K',
    });
    assert.deepEqual(buildGeminiImageConfig('1:1', 'gemini-3-pro-image-preview', '4096x4096'), {
      aspectRatio: '1:1',
      imageSize: '4K',
    });
  });

  it('常见 2K 档位（显式 2K 或 1200~2999px 长边）保持 imageSize=2K，不误烧 4K 额度', () => {
    assert.deepEqual(buildGeminiImageConfig('16:9', 'gemini-3-pro-image-preview', '2K'), {
      aspectRatio: '16:9',
      imageSize: '2K',
    });
    assert.deepEqual(buildGeminiImageConfig('16:9', 'gemini-3-pro-image-preview', '2560x1440'), {
      aspectRatio: '16:9',
      imageSize: '2K',
    });
    assert.deepEqual(buildGeminiImageConfig('9:16', 'gemini-3.1-flash-image-preview', '1440x2560'), {
      aspectRatio: '9:16',
      imageSize: '2K',
    });
    assert.deepEqual(buildGeminiImageConfig('16:9', 'gemini-3-pro-image-preview', '2048x1152'), {
      aspectRatio: '16:9',
      imageSize: '2K',
    });
  });

  it('小尺寸、显式 1K 或仅传画幅比例时下发 imageSize=1K；2.5 模型不传 imageSize', () => {
    assert.deepEqual(buildGeminiImageConfig('1:1', 'gemini-3-pro-image-preview', '1K'), {
      aspectRatio: '1:1',
      imageSize: '1K',
    });
    assert.deepEqual(buildGeminiImageConfig('1:1', 'gemini-3-pro-image-preview', '1024x1024'), {
      aspectRatio: '1:1',
      imageSize: '1K',
    });
    assert.deepEqual(buildGeminiImageConfig('16:9', 'gemini-3-pro-image-preview', '16:9'), {
      aspectRatio: '16:9',
      imageSize: '1K',
    });
    assert.deepEqual(buildGeminiImageConfig('16:9', 'gemini-2.5-flash-image', '4K'), {
      aspectRatio: '16:9',
    });
  });
});
