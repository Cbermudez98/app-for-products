import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { IsText } from './is-text.decorator';

class NoteDto {
  @IsText(5)
  text: string;
}

describe('IsText', () => {
  const errorsOf = (text: unknown) =>
    validateSync(plainToInstance(NoteDto, { text }));

  it('trims the text before validating it', () => {
    const note = plainToInstance(NoteDto, { text: '  hola ' });

    expect(note.text).toBe('hola');
    expect(validateSync(note)).toHaveLength(0);
  });

  it('rejects a text with only spaces', () => {
    expect(errorsOf('   ')[0].constraints).toHaveProperty('isNotEmpty');
  });

  it('rejects a value that is not a text', () => {
    expect(errorsOf(123)[0].constraints).toHaveProperty('isString');
  });

  it('rejects a text longer than the limit', () => {
    expect(errorsOf('demasiado')[0].constraints).toHaveProperty('maxLength');
  });
});
